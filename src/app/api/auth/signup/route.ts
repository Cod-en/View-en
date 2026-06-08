import z from "zod"
import bcrypt from "bcrypt"
import validator from "validator"
import { protect } from "@/utils/security"
import { generateOTP, validateOTP } from "@/utils/Otp"
import { FirstCase, newDate } from "@/utils/functions"
import { NextRequest, NextResponse } from "next/server"
import { History, Notification, User } from "../../../../../prisma/models"
import { createHistory, createNotification, directMail } from "@/utils/defaults"

const SignupSchema = z.object({
  isOrg: z.boolean().optional(),
  name: z.string().trim().min(4).max(40),
  password: z.string().trim().min(6).max(100)
  .refine(validator.isStrongPassword, { message: 'Password is too weak.' }),
})

export const POST = async (req: NextRequest) => {
  const ratelimit = await protect( req , {
    rateLimit: 'moderate',
    route: 'signup:regular',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error } , { status: ratelimit.status })

  try {
    const { name , isOrg , password } = await req.json()

    // Validate - Front-end perform specific tasks
    const parsed = SignupSchema.safeParse({ name , isOrg , password })

    if (!parsed.success) return NextResponse.json({ error: 'Invalid signup credentials' } , { status: 400 })

    // Unique checks
    const nameExists = await User.findUnique({ where: { subname: name.toLowerCase() } })

    if ( nameExists ) return NextResponse.json({ error: 'Username unavailable.' }, { status: 400 })

    // Hash password
    const hashedPassword = await bcrypt.hash( password, 12 )

    // Create user
    const user = await User.create({
      data: {
        name,
        inMist: isOrg,
        provider: 'CUSTOM',
        password: hashedPassword,
        subname: name.toLowerCase(),
        type: isOrg ? 'ORG' : 'REGULAR',
      }
    })

    const uid = user.id; const date = newDate()

    const data = createHistory('signup', { uid, date , name })

    const history = await History.create({ data })

    const notification = createNotification('signup', { uid , name , id: history.id })

    await Notification.create({ data: notification })
    
    return NextResponse.json({ name, provider: user.provider } , { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Something went wrong. Please try again' }, { status: 500 })
  }
}

export const PATCH = async (req: NextRequest) => {
  const ratelimit = await protect( req , {
    requireAuth: true,
    rateLimit: 'strict',
    route: 'profile:update-security',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error } , { status: ratelimit.status })
  
  const token = ratelimit.token!

  try {
    const { code , email , passkey, password } = await req.json()

    const user = await User.findUnique({ 
      where: { id: token.id ?? '' }
    });

    const invalid = email && !validator.isEmail(email)
    const short = passkey && String(passkey).length !== 8
    const mismatch = passkey && typeof passkey !== 'number'

    if ( invalid ) return NextResponse.json({ error: 'Invalid email format.'}, { status: 400 })
    if ( short ) return NextResponse.json({ error: 'An eight-digit passkey is required.' }, { status: 400 })
    if ( mismatch ) return NextResponse.json({ error: 'Passkey is required as a number.' }, { status: 400 })
    if ( !email && !passkey ) return NextResponse.json({ error: 'Invalid profile update credentials.' }, { status: 400 })
    if ( !user ) return NextResponse.json({ error: 'Profile update failure' }, { status: 404 })
    if ( !password ) return NextResponse.json({ error: 'Confirm changes with current password.' }, { status: 404 })

    const isCorrect = await bcrypt.compare( password , user.password )
    const emailExists = await User.findFirst({ where: { email }})

    if ( !isCorrect ) return NextResponse.json({ error: 'Invalid credetials.' }, { status: 400 })
    if ( emailExists ) return NextResponse.json({ error: 'Invalid update credentials.' }, { status: 400 })

    if ( passkey && !user.email ) return NextResponse.json({ message: 'Add email to change passkey.' }, { status: 400 })

    if ( !code && user.email ) {
      const code = await generateOTP( user.id , 'email OTP')
      // await 
      return NextResponse.json({ message: 'Confirm with OTP from email.' }, { status: 200 })
    }

    if ( user.email ) await validateOTP( user.id , code )

    const hashedkey = await bcrypt.hash( String(passkey) , 10 )
    const emails = user.provider === 'CUSTOM' ? email.trim().toLowerCase() : null

    await User.update({
      where: { id: user.id },
      data: {
        email: emails || user.email,
        passkey: passkey ? hashedkey : user.passkey
      }
    })

    const uid = user.id; const date = newDate()
    const updatePropsWriteup = FirstCase(`
      ${ passkey ? 'passkey': '' }${ passkey && emails ? ' and ' : '' }${ emails ? 'email ': '' }
    `)

    const data = createHistory('profile update', { uid , keyword: updatePropsWriteup })

    const history = await History.create({ data })

    const notification = createNotification('profile update', { uid , date , id: history.id , keyword: updatePropsWriteup })

    await Notification.create({ data: notification })

    const key = passkey && emails ? 'email-passkey update' : 'profile update'

    if ( email ) await directMail( key , { to: email , variables: { date: newDate() , keyword: updatePropsWriteup.toLocaleLowerCase() }})

    if ( user.email ) await directMail( key , { to: user.email , variables: { date: newDate() , keyword: updatePropsWriteup.toLocaleLowerCase() }})

    return NextResponse.json({ email , message: !email || emails ? 'Update successful.' : 'Only custom users are allowed to update email.'}, {status: 200 })
  } catch {
    if ( token?.email ) await directMail('email-passkey update failure' , { to: token.email , variables: { name: token.name ?? 'User' , date: newDate() }})
    
    return NextResponse.json({ error: 'Something went wrong. Please try again' }, { status: 500 })
  }
}


export const DELETE = async ( req: NextRequest ) => {
  const ratelimit = await protect( req , {
    requireAuth: true,
    rateLimit: 'strict',
    route: 'profile:blurring',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error } , { status: ratelimit.status })
  
  const token = ratelimit.token!

  try {
    const { code , passkey , password } = await req.json()

    const user = await User.findUnique({  where: { id: token.id ?? '' } });

    if ( !user ) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    if ( !user.email ) return NextResponse.json({ error: 'Blurring failed. Please add email to your account.' }, { status: 400 })
    if ( !user.passkey ) return NextResponse.json({ error: 'Blurring failed. Please add passkey to your account.' }, { status: 400 })

    const isValid = await bcrypt.compare( passkey , user.passkey )
    const isCorrect = await bcrypt.compare( password , user.password )
    
    if ( !isValid ) return NextResponse.json({ error: 'Blurring failed. Please try again' }, { status: 500 })
    if ( !isCorrect ) return NextResponse.json({ error: 'Blurring failed. Please try again' }, { status: 500 })

    if ( !code ) {
      const code = await generateOTP( user.id , 'Blur OTP')
      // await
      return NextResponse.json({ message: 'Confirm with OTP from email.' }, { status: 200 })
    }

    await validateOTP( user.id , code )

    if ( !user.email ) return NextResponse.json({ message: 'Add email to blur account.' }, { status: 400 })

    await User.update({
      where: { id: user.id },
      data: { blurred: true }
    })

    const uid = user.id; const date = newDate()
    const data = createHistory('blur success', { uid , date , name: user.name })

    const history = await History.create({ data })

    const notification = createNotification('blur success', { uid , date , id: history.id })

    await Notification.create({ data: notification })

    await directMail('blur success' , { to: user.email , variables: { name: user.name , date: newDate() }})
    
    return NextResponse.json({ message: 'Account blurred successfully.' }, { status: 200 })
  } catch {
    if ( token.email ) await directMail('blur failure' , { to: token.email , variables: { name: token.name ?? token.email , date: newDate() }})
    return NextResponse.json({ error: 'Something went wrong. Please try again' }, { status: 500 })
  }
}