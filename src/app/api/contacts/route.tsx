import z from 'zod'
import validator from 'validator'
import { protect } from '@/utils/security'
import { NextResponse , NextRequest } from 'next/server'
import { LowerCase , newDate, UpperCase } from "../../../utils/functions"
import { Contacts , User , Notification } from '../../../../prisma/models'
import { CONTACT } from '../../../../generated/prisma'

const ContactSchema = z.object({
  msg: z.string().trim(),
  type: z.string().trim(),
  name: z.string().trim(),
})

export const GET = async ( req: NextRequest ) => {
  const ratelimit = await protect( req , {
    requireAuth: true,
    rateLimit: 'moderate',
    route: 'contact',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })

  try{
    const token = ratelimit.token!

    const user = await User.findUnique({
      where: { id: token.id! }
    })

    if ( user?.type !== 'OWNER' ) return NextResponse.json({error: 'You have no mail contacts.'}, {status: 400})

    const contacts = await Contacts.findMany({
      orderBy: { createdAt: "desc" }
    })

    if (!contacts || contacts.length === 0) return NextResponse.json([], { status: 200 })

    return NextResponse.json( contacts , {status: 200})
  }
  catch(err){
    return NextResponse.json({error: "Failed to fetch contacts."}, {status: 400})
  }
}

export const POST = async ( req: NextRequest ) => {
  const ratelimit = await protect( req , {
    rateLimit: 'strict',
    route: 'contact:send',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })

  try{
    const { name , email , msg , type } = await req.json()
    
    const token = ratelimit.token!
    
    const user = await User.findFirst({
      where: { id: token.id! }
    })

    const parsed = ContactSchema.safeParse({ msg , type , name })

    if (!parsed.success) return NextResponse.json({ error: 'Invalid signup credentials' } , { status: 400 })

    if (!validator.isEmail(email) && !user ) return NextResponse.json({ error: 'Please submit message with a valid email entry.' }, { status: 400 })

    const normalizedType = UpperCase(type) as CONTACT

    await Contacts.create({
      data: {
        content: msg,
        type: normalizedType,
        name: user?.name || name,
        senderId: user?.id || null,
        email: user?.email || email,
      }
    })

    if ( user ) await Notification.create({
      data: {
        userId: user.id,
        type: "CONTACT",
        class: "RESPONSE",
        content: [
          `View-en received your ${LowerCase(type)} on ${newDate()}.`,
          'Check up later for a reply on your email or via notifications. Thank you.'
        ],
      }
    })
      
    return NextResponse.json({mssg: `${type[0].toLocaleUpperCase()}${type.toLocaleLowerCase().slice(1)} sent successfully. Cod-en will get back to you shortly.`}, { status: 200 })
  } catch {
    return NextResponse.json({error: 'Error occured in the process. Try again later.'}, { status: 400 })
  }
}