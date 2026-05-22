import z from 'zod'
import bcrypt from 'bcrypt'
import validator from 'validator'
import { protect } from '@/utils/security'
import sendMail from '../../../../utils/mailer'
import { NextRequest, NextResponse } from 'next/server'
import { FirstCase, newDate } from '../../../../utils/functions'
import { generateOTP , validateOTP } from '../../../../utils/Otp'
import { User , History , Notification } from "../../../../../prisma/models"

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
    const nameExists = await User.findUnique({ where: { name: name.toLowerCase() } })

    if ( nameExists ) return NextResponse.json({ error: 'Username unavailable.' }, { status: 400 })

    // Hash password
    const hashedPassword = await bcrypt.hash( password, 12 )

    // Create user
    const user = await User.create({
      data: {
        name: name.toLowerCase(),
        password: hashedPassword,
        type: isOrg ? 'ORG' : 'REGULAR',
      }
    })

    const history = await History.create({
      data: {
        type: 'PROFILE',
        class: 'SIGNUP',
        status: 'SUCCESS',
        userId: user.id,
        subject: 'Successful sign up',
        content: `Successful sign up to View-en at ${newDate()}.`
      }
    })

    await Notification.create({
      data: {
        type: 'PROFILE',
        class: 'SIGNUP',
        userId: user.id,
        link: `/activity/${history.id}`,
        content: [
          `Welcome onbaord, ${user.name}.`,
          'Secure your account by adding your email and passkey.',
          'Start up your experience by creating your firt leaf or branching in existing leafs. Learn more about profile settings and control from our help  pages'
        ]
      }
    })
    
    return NextResponse.json({ name: user.name, provider: user.provider } , { status: 201 })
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
      where: { id: token.id! }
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
    if ( !emailExists ) return NextResponse.json({ error: 'Invalid update credentials.' }, { status: 400 })

    if ( !code && user.email ) {
      await generateOTP( user.id , 'email OTP')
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

    const updatePropsWriteup = FirstCase(`
      ${ passkey ? 'passkey': '' }${ passkey && emails ? ' and ' : '' }${ emails ? 'email ': '' }
    `)

    const history = await History.create({
      data: {
        type: 'PROFILE',
        class: 'UPDATE',
        userId: user.id,
        status: 'SUCCESS',
        subject: 'Successful profile update',
        content: ` ${ updatePropsWriteup } changed successfully at ${newDate()}.`
      }
    })

    await Notification.create({
      data: {
        type: 'PROFILE',
        userId: user.id,
        class: 'UPDATE',
        link: `/activity/${history.id}`,
        content: [
          'Successful profile update.',
          `Your ${ updatePropsWriteup.toLowerCase() } was changed successfully at ${newDate()}.`,
        ]
      }
    })

    if ( user.email ) await sendMail({
      to: user.email ,
      text: "Successful profile update" ,
      subject : "Successful profile update",
      messages: passkey && email ? [
        `A new passkey was added to ${user.name}'${!user.name.endsWith('s') ? 's' : ''} account ${ email ? 'and email was updated ' : '' }at ${newDate()}.`
      ] :
      passkey ? [ `A new passkey was added to ${user.name}'${!user.name.endsWith('s') ? 's' : ''} account at ${newDate()}.` ] :

      [ `Email for ${user.name} was updated at ${newDate()}.` ],

      link: {cap: 'For more information, view ', address: `/activity/${history.id}`, title: 'update history'}
    })

    return NextResponse.json({ email , message: !email || ( email && emails ) ? 'Update successful.' : 'Only custom users are allowed to update email.'}, {status: 200 })
  } catch {
    if ( token?.email ) await sendMail({
      to: token.email ,
      text: "Unsuccessful update attempt" ,
      subject : "Unsuccessful update attempt",
      messages: [
        `Profile update attempt failed at ${newDate()}.`,
        'If this was not you kindly ignore and ensure you secure log in credentials.'
      ],
      link: null
    })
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

    const user = await User.findUnique({  where: { id: token.id! } });

    if ( !user ) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    if ( !user.email ) return NextResponse.json({ error: 'Blurring failed. Please add email to your account.' }, { status: 400 })
    if ( !user.passkey ) return NextResponse.json({ error: 'Blurring failed. Please add passkey to your account.' }, { status: 400 })

    const isValid = await bcrypt.compare( passkey , user.passkey )
    const isCorrect = await bcrypt.compare( password , user.password )
    
    if ( !isValid ) return NextResponse.json({ error: 'Blurring failed. Please try again' }, { status: 500 })
    if ( !isCorrect ) return NextResponse.json({ error: 'Blurring failed. Please try again' }, { status: 500 })

    if ( !code ) {
      const code = await generateOTP( user.id , 'Blur OTP')
      return NextResponse.json({ message: 'Confirm with OTP from email.' }, { status: 200 })
    }

    await validateOTP( user.id , code )

    await User.update({
      where: { id: user.id },
      data: { blurred: true }
    })

    const history = await History.create({
      data: {
        class: 'BLOCK',
        type: 'PROFILE',
        userId: user.id,
        status: 'SUCCESS',
        subject: 'Successful profile blurring',
        content: ` ${user.name} blurred successfully at ${newDate()}.`
      }
    })

    await Notification.create({
      class: 'BLOCK',
      type: 'PROFILE',
      userId: user.id,
      link: `/activity/${history.id}`,
      content: [
        `You successfully blured your account at ${newDate()}.`,
        'Recover your account to regain access and continue with View-en.'
      ]
    })

    await sendMail({
      to: user.email ,
      text: "Successful account blurring" ,
      subject : "Successful account blurring",
      messages: [
        `Your account was blurred successfully for ${user.name} at ${newDate()}.`
      ],
      link: {cap: 'For more information, view ', address: `/activity/${history.id}`, title: 'update history'}
    })
  } catch {
    if ( token.email ) await sendMail({
      to: token.email ,
      text: "Unsuccessful blur attempt" ,
      subject : "Unsuccessful blur attempt",
      messages: [
        `Account blurring attempt failed at ${newDate()}.`,
        'If this was not you kindly ignore and ensure you secure log in credentials.'
      ],
      link: null
    })
    return NextResponse.json({ error: 'Something went wrong. Please try again' }, { status: 500 })
  }
}