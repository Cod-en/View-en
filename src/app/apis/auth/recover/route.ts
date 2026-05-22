import z from 'zod'
import bcrypt from 'bcrypt'
import validator from 'validator'
import { protect } from '@/utils/security'
import { newDate } from '@/utils/functions'
import { generateOTP, validateOTP } from '@/utils/Otp'
import { NextRequest, NextResponse } from 'next/server'
import { createHistory, createNotification, directMail } from '@/utils/defaults'
import { History, Notification, User } from '../../../../../prisma/models'
import { Provider } from '../../../../../generated/prisma'

const RecoveryShema = z.object({
  name: z.string(),
  email: z.string(),
  passkey: z.string(),
})

const CompleteShema = z.object({
  email: z.string(),
  password: z.string().trim().min(6).refine(validator.isStrongPassword, { message: 'Password is too weak.' }),
})

export const POST = async (req: NextRequest) => {
  const { passkey , email , name } = await req.json()

  const ratelimit = await protect( req , {
    targetName: name,
    rateLimit: 'strict',
    route: 'recovery:regular',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })
  
  const user = await User.findUnique({ where: { subname: name.toLowerCase() } })
  
  try {
    // Validate - Front-end perform specific tasks
    const parsed = RecoveryShema.safeParse({ name , email , passkey })

    if (!parsed.success) return NextResponse.json({ error: 'Please fill all recovery credentials' } , { status: 400 })

    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    if ( user.provider !== 'CUSTOM' ) return NextResponse.json({ error: 'User is not assigned with a custom account.' }, { status: 400 })

    const isCorrect = await bcrypt.compare( passkey , user.passkey??'' )

    if (!isCorrect) return NextResponse.json({ error: 'Incorrect credentials.' }, { status: 400 })

    const code = await generateOTP( user.id , 'Recovery OTP' )
    // await

    const data = createNotification('otp success', { uid: user.id , date: newDate() , class: 'RECOVERY' , type: "PROFILE" })

    await Notification.create({ data })

    return NextResponse.json({ message: `OTP has been sent to ${email}. Confirm recovery from email.` }, { status: 200 })

    } catch {
    if ( user ) {
      const data = createNotification('recovery failure', { uid: user.id , date: newDate() })

      await Notification.create({ data })

      if ( user.email ) await directMail('recovery failure' , { to: user.email , variables: { date: newDate() }})
    }
    return NextResponse.json({ error: 'Something went wrong. Please try again' }, { status: 500 })
  }
}


export const PATCH = async (req: NextRequest) => {

  const ratelimit = await protect( req , {
    rateLimit: 'strict',
    route: 'recovery:regular',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })

  // fnishes recovery for custom accounts
  const { password , email , code } = await req.json()

  // Validate - Front-end perform specific tasks
  const parsed = CompleteShema.safeParse({ email , password })

  if (!parsed.success) return NextResponse.json({ error: 'Please fill all recovery credentials' } , { status: 400 })

  const user = await User.findFirst({ where: { email } });
  
  try {
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    if ( user.provider !== 'CUSTOM' ) return NextResponse.json({ error: 'User is not assigned with a custom account.' }, { status: 400 })

    if ( !code ) return NextResponse.json({ message: 'Could not decode OTP. Try again.' }, { status: 200 })

    await validateOTP( user.id , code )

    const hashedPassword = await bcrypt.hash( password ?? user.email?.split('@')[0] ?? user.name , 12 )
      
    await User.update({
      where: { email , id: user.id , name: user.name },
      data: {
        email: null,
        passkey: null,
        blurred: false,
        password: hashedPassword,
        provider: 'CUSTOM' as Provider,
      }
    })

    const uid = user.id; const date = newDate()
    const data = createHistory('recovery success', { uid , date })

    const history = await History.create({ data })
    
    const notification = createNotification('recovery success', { uid , date , id: history.id })

    await Notification.create({ data: notification })

    if ( user.email ) await directMail('recovery success' , { to: user.email , variables: { date ,id: history.id }})

    return NextResponse.json({ message: 'Successful recovery.' , name: user.name , password }, {status: 200 })
    
  } catch (error) {
    if ( user ) {
      const data = createNotification('recovery failure', { uid: user.id , date: newDate() })

      await Notification.create({ data })

      if ( email ) await directMail('recovery failure' , { to: email , variables: { date: newDate() }})

      if ( user.email ) await directMail('recovery failure' , { to: user.email , variables: { date: newDate() }})
    }
    return NextResponse.json({ error: 'Something went wrong. Please try again' }, { status: 500 })
  }
}