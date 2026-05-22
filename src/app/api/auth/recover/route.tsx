import bcrypt from 'bcrypt'
import validator from 'validator'
import { protect } from '@/utils/security'
import sendMail from '../../../../utils/mailer'
import { newDate } from '../../../../utils/functions'
import { NextRequest, NextResponse } from 'next/server'
import { generateOTP , validateOTP } from '../../../../utils/Otp'
import { User , History , Notification } from "../../../../../prisma/models"

export const POST = async (req: NextRequest) => {
  const { passkey , email , name } = await req.json()

  const ratelimit = await protect( req , {
    targetName: name,
    rateLimit: 'strict',
    route: 'recovery:regular',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })
  
  const user = await User.findUnique({ where: { name } });
  
  try {
    if (!name) return NextResponse.json({ error: 'Username is required for account recovery.' }, { status: 400 })
    if (!email) return NextResponse.json({ error: 'An email is required for account recovery.' }, { status: 400 })
    if (!passkey) return NextResponse.json({ error: 'User passkey is required for account recovery.' }, { status: 400 })

    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    if ( user.provider !== 'CUSTOM' ) return NextResponse.json({ error: 'User is not assigned with a custom account.' }, { status: 400 })

    const isCorrect = await bcrypt.compare( passkey , user.passkey )

    if (!isCorrect) return NextResponse.json({ error: 'Incorrect credentials.' }, { status: 400 })

    const code = await generateOTP( user.id , 'Recovery OTP' )
    await Notification.create({
      data: {
        type: "PROFILE",
        userId: user.id,
        class: "RECOVERY",
        content: [
          `A recovery OTP was requested at ${newDate()}.`
        ],
      }
    });

    return NextResponse.json({ message: `OTP has been sent to ${email}. Confirm recovery from email.` }, { status: 200 })

    } catch {
    if ( user ) {
      await Notification.create({
        data: {
          type: "PROFILE",
          userId: user.id,
          class: "RECOVERY",
          content: [`Account recovery for failed at ${newDate()}.`],
        }
      });

      if ( user.email ) await sendMail({
        to: user.email ,
        text: "Unsuccessful recovery attempt" ,
        subject : "Unsuccessful recovery attempt",
        messages: [
          `Password recovery attempt failed at ${newDate()}.`,
          'If this was not you kindly ignore and ensure you secure log in credentials.'
        ],
        link: null
      })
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
  const pass = password.trim()

  const user = await User.findFirst({ where: { email } });
  
  try {

    if (!email) return NextResponse.json({ error: 'An email is required for account recovery.' }, { status: 400 })

    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    
    if ( pass && pass.length < 6 ) return NextResponse.json({ error: 'New password must be at least six characters long' }, { status: 400 })

    if ( pass && !validator.isStrongPassword(pass) ) return NextResponse.json({ error: 'Password is to weak.' }, { status: 400 })

    if ( user.provider !== 'CUSTOM' ) return NextResponse.json({ error: 'User is not assigned with a custom account.' }, { status: 400 })

    if ( !code ) return NextResponse.json({ message: 'Could not decode OTP. Try again.' }, { status: 200 })

    await validateOTP( user.id , code )
      
    await User.update({
      where: { email , id: user.id , name: user.name },
      data: {
        email: null,
        passkey: null,
        blurred: false,
        password: pass || user.email?.split('@')[0] || user.name
      }
    })

    const history = await History.create({
      data: {
        type: "PROFILE",
        userId: user.id,
        class: "RECOVERY",
        status: "SUCCESS",
        subject: "Successful account recovery",
        content: `Account was recovered and password was changed successfully at ${newDate()}.`,
      }
    });

    await Notification.create({
      data: {
        type: "PROFILE",
        userId: user.id,
        class: "RECOVERY",
        link: `/activity/${history.id}`,
        content: [
          'Your account has been recovered.',
          `Your credentials have been reset successful at ${newDate()}.`,
          'Please visit yout profile page to view recent changes to your credentials.'
        ],
      }
    });

    if ( user.email ) await sendMail({
      to: user.email,
      text: "Successful account recovery" ,
      subject : "Successful account recovery",
      messages: [
        `Account was recovered and password was changed successfully at ${newDate()}.`
      ],
      link: {cap: 'For more information, view ', address: `/history/${history.id}`, title: 'recovery history'}
    })

    return NextResponse.json({ message: "Successful recovery." , name: user.name , password }, {status: 200 })
  } catch (error) {
    if ( user ) {
      await Notification.create({
        data: {
          type: "PROFILE",
          userId: user.id,
          class: "RECOVERY",
          content: [`Account recovery for failed at ${newDate()}.`],
        }
      });

      if ( email ) await sendMail({
        to: email ,
        text: "Unsuccessful recovery attempt" ,
        subject : "Unsuccessful recovery attempt",
        messages: [
          `Password recovery attempt failed at ${newDate()}.`,
          'If this was not you kindly ignore and ensure you secure log in credentials.'
        ],
        link: null
      })
    }
    return NextResponse.json({ error: 'Something went wrong. Please try again' }, { status: 500 })
  }
}