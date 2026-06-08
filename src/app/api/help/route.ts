import { protect } from '@/utils/security'
import { Help } from  '../../../../prisma/models'
import { NextRequest, NextResponse } from 'next/server'

export const GET = async ( req: NextRequest ) => {

  const ratelimit = await protect( req , {
    route: 'help get',
    rateLimit: 'loose',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })

  try{
    const help = await Help.findMany({
      orderBy: { createdAt: "desc" },
      select: { slug: true , title: true , category: true }
    })

    if ( !help || help.length === 0 ) return NextResponse.json([], { status: 200 })

    return NextResponse.json( help , {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to get help titles."}, {status: 400})
  }
}