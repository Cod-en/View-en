import z from 'zod'
import validator from 'validator'
import { protect } from '@/utils/security'
import { createNotification } from '@/utils/defaults'
import { CONTACT } from '../../../../generated/prisma'
import { NextResponse , NextRequest } from 'next/server'
import { Contacts , User , Notification } from '../../../../prisma/models'
import { FirstCase, LowerCase , newDate, UpperCase } from "../../../utils/functions"

const ContactSchema = z.object({
  msg: z.string().trim(),
  type: z.string().trim(),
  name: z.string().trim(),
})

export const GET = async ( req: NextRequest ) => {
  const ratelimit = await protect( req , {
    route: 'contact',
    requireAuth: true,
    rateLimit: 'moderate',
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
    rateLimit: 'moderate',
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

    if ( user ) {
      const data = createNotification('contact success', { date: newDate() , uid: user?.id , keyword: LowerCase(type) })

      await Notification.create({ data })
    }
      
    return NextResponse.json({mssg: `${FirstCase(type)} sent successfully. Cod-en will get back to you shortly.`}, { status: 200 })
  } catch {
    return NextResponse.json({error: 'Error occured in the process. Try again later.'}, { status: 400 })
  }
}