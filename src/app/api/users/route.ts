import z from 'zod'
import bcrypt from 'bcrypt'
import validator from 'validator'
import { protect } from '@/utils/security'
import { NextRequest, NextResponse } from 'next/server'
import { FirstCase, newDate } from '../../../utils/functions'
import { User , History , Notification } from "../../../../prisma/models"
import { createHistory, createNotification, directMail } from '@/utils/defaults'

const SignupSchema = z.object({
  name: z.string().trim().min(4).max(40).optional(),
  password: z.string().trim().min(6).max(100)
  .refine(validator.isStrongPassword, { message: 'Password is too weak.' }).optional(),
})

export const GET = async ( req: NextRequest ) => {

  const ratelimit = await protect( req, {
    requireAuth: true,
    rateLimit: 'moderate',
    route: 'users:leafs:fetch',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error } , { status: ratelimit.status })

  try{
    const token = ratelimit.token!

    const user = await User.findUnique({
      where: { id: token.id ?? '' },
      select: {
        id: true,
        name: true,
        icon: true,
        email: true,
        about: true,
        media: true,
        status: true,
        subname: true,
        createdAt: true,
        updatedAt: true,

        type: true,
        visible: true,
        blurred: true,
        provider: true,
        tag: true,
        expiry: true,
        streak: true,
        inMist: true,
      }
    })

    if ( !user ) return NextResponse.json({ error: 'User not found.' } , { status: 404 })

    return NextResponse.json( user , { status: 200 })
  } catch {
    return NextResponse.json({ error: 'Unexpected error ocurred Try again later.' }, { status: 500 })
  }
}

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
      where: { id: token.id ?? '' }
    })

    const { name , password , pass } = await req.json()

    // validate
    if ( !user ) return NextResponse.json({ error: 'User not found.'}, { status: 404 })

    const parsed = SignupSchema.safeParse({ name , password })

    if (!parsed.success) return NextResponse.json({ error: 'Invalid credentials' } , { status: 400 })

    // Unique checks
    const nameExists = await User.findUnique({
      where: { subname: name.toLowerCase() }
    })

    if ( nameExists && nameExists.id !== user.id ) return NextResponse.json({ error: 'Username unavailable.' }, { status: 400 })

    const isCorrect = await bcrypt.compare( pass , user.password )
    if (!isCorrect) return NextResponse.json({ error: 'Incorrect credentials.' }, { status: 400 })

    // Hash password
    const hashedPassword = await bcrypt.hash( password.trim(), 12 )
    
    const newUser = await User.update({
      where: { id: token.id ?? '' },
      data: {
        name: name?? user.name,
        password: password ? hashedPassword : user.password,
        subname: name.toLowerCase()?? user.name.toLowerCase(),
      }
    })
    
    const uid = user.id; const date = newDate()
    const updatePropsWriteup = FirstCase(`
      ${ name ? 'username': '' }${ name && password ? ' and ' : '' }${ password ? 'password ': '' }
    `)
    
    const data = createHistory('profile update', { uid , keyword: updatePropsWriteup })

    const history = await History.create({ data })

    const notification = createNotification('profile update', { uid , date , id: history.id , keyword: updatePropsWriteup })

    await Notification.create({ data: notification })

    if ( user.email ) await directMail( 'profile update' , { to: user.email , variables: { date: newDate() , keyword: updatePropsWriteup.toLocaleLowerCase() }})
    
    return NextResponse.json({ name: newUser.name } , { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Something went wrong. Please try again' }, { status: 500 })
  }
}
