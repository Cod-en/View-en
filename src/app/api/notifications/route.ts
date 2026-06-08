import { protect } from '@/utils/security'
import { NextRequest, NextResponse } from 'next/server'
import { Notification } from  '../../../../prisma/models'

export const GET = async ( req: NextRequest ) => {

  const ratelimit = await protect( req , {
    requireAuth: true,
    rateLimit: 'loose',
    route: 'noti:fetch',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })

  try{
    const token = ratelimit.token!

    const notifications = await Notification.findMany({
      where: { userId: token.id ?? '' },
      orderBy: { createdAt: "desc" }
    })

    if (!notifications || notifications.length === 0) return NextResponse.json([], { status: 200 })

    return NextResponse.json( notifications , {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to get notifications."}, {status: 400})
  }
}

export const DELETE = async ( req: NextRequest ) => {
  const ratelimit = await protect( req , {
    requireAuth: true,
    rateLimit: 'loose',
    route: 'noti:del',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })
  
  const { id } = await req.json()

  try{
    const token = ratelimit.token!
      
    const notification = await Notification.delete({ where: { id: id , userId: token.id ?? '' } })

    if (!notification) return NextResponse.json({error: 'Notification not found.'}, { status: 400 })

    return NextResponse.json({mssg: 'Notification deleted.'}, {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to delete notification."}, {status: 400})
  }
}

export const PATCH = async ( req: NextRequest ) => {
  const ratelimit = await protect( req , {
    requireAuth: true,
    rateLimit: 'loose',
    route: 'noti:read',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })
  
  const token = ratelimit.token!
  const { id } = await req.json()

  try{
    const notification = await Notification.update({
      data: { read: true },
      where: { id: id , userId: token.id ?? '' }
    })

    if (!notification) return NextResponse.json({error: 'Could not update notification.'}, { status: 400 })

    return NextResponse.json({mssg: 'Notification marked as read.'}, {status: 200})
  }
  catch {
    return NextResponse.json({error: "Notification read."}, {status: 400})
  }
}

export const POST = async ( req: NextRequest ) => {

  const ratelimit = await protect( req , {
    requireAuth: true,
    rateLimit: 'loose',
    route: 'noti:action',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })
  
  const { action } = await req.json()
  if (action !== 'update' && action !== 'delete') return NextResponse.json({ error: `Could not process unrecognized action ; ${action}.` }, { status: 400 })

  try{
    const token = ratelimit.token!
    
    const notification = action === "update" ? 
      await Notification.updateMany({
        data: { read: true },
        where: { userId: token.id ?? '' , read: false }
      }) : 

      action === 'delete' &&

      await Notification.deleteMany({
        where: { userId: token.id ?? '' }
      })
      
    if (!notification) return NextResponse.json({error: `Could not ${action} notifications.`}, { status: 400 })

    return NextResponse.json({mssg: `Notifications ${action}d.`}, {status: 200})
  }
  catch {
    return NextResponse.json({error: `Failed to ${action} notifications.`}, {status: 400})
  }
}