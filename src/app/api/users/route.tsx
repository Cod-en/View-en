import z from 'zod'
import bcrypt from 'bcrypt'
import validator from 'validator'
import { protect } from '@/utils/security'
import sendMail from '../../../utils/mailer'
import { NextRequest, NextResponse } from 'next/server'
import { FirstCase, newDate } from './../../../utils/functions'
import { User , History , Notification } from "../../../../prisma/models"

const SignupSchema = z.object({
  name: z.string().trim().min(4).max(40).optional(),
  password: z.string().trim().min(6).max(100)
  .refine(validator.isStrongPassword, { message: 'Password is too weak.' }).optional(),
})

export const PATCH = async (req: NextRequest) => {

  const ratelimit = await protect( req , {
    requireAuth: true,
    rateLimit: 'strict',
    route: 'profile:update-info',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })

  try {
    const token = ratelimit.token!

    const user = await User.findUnique({
      where: { id: token.id! }
    })

    const { name , password , pass } = await req.json()

    // validate
    if ( !user ) return NextResponse.json({ error: 'User not found.'}, { status: 404 })

    if ( !name.trim() && !password.trim()) return NextResponse.json({ error: "No fields provided for change."}, { status: 400 })

    const parsed = SignupSchema.safeParse({ name , password })

    if (!parsed.success) return NextResponse.json({ error: 'Invalid signup credentials' } , { status: 400 })

    // Unique checks
    const nameExists = await User.findUnique({ where: { name } })

    if ( nameExists ) return NextResponse.json({ error: 'Username unavailable.' }, { status: 400 })

    const isCorrect = await bcrypt.compare( pass , user.password )
    if (!isCorrect) return NextResponse.json({ error: 'Incorrect credentials.' }, { status: 400 })

    // Hash password
    const hashedPassword = await bcrypt.hash( password.trim(), 12 )
    
    const newUser = await User.update({
      where: { id: token.id! },
      data: {
        name: name?? user.name,
        password: password ? hashedPassword : user.password,
      }
    })
    
    const updatePropsWriteup = FirstCase(`
      ${ name ? 'username': '' }${ name && password ? ' and ' : '' }${ password ? 'password ': '' }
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
      messages: password && name ? [
        `Password and username was updated at ${newDate()}.`
      ] :
      password ? [ `Password for ${user.name} was changed at ${newDate()}.` ] :

      [ `Your username was updated to ${user.name} at ${newDate()}.` ],

      link: {cap: 'For more information, view ', address: `/activity/${history.id}`, title: 'update history'}
    })

    
    return NextResponse.json(
      { name: newUser.name },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof Error ) return NextResponse.json({ error: 'Something went wrong. Please try again' }, { status: 500 })
  }
}
