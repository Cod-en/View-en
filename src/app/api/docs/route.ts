import { protect } from '@/utils/security'
import { Docs } from  '../../../../prisma/models'
import { NextRequest, NextResponse } from 'next/server'

export const GET = async ( req: NextRequest ) => {

  const ratelimit = await protect( req , {
    route: 'doc get',
    rateLimit: 'loose',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })

  try{
    const docs = await Docs.findMany({
      orderBy: { createdAt: "desc" },
      select: { slug: true , title: true , category: true }
    })

    if ( !docs || docs.length === 0 ) return NextResponse.json([], { status: 200 })

    return NextResponse.json( docs , {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to get documentations."}, {status: 400})
  }
}