import { protect } from '@/utils/security'
import { Docs } from  '../../../../../prisma/models'
import { NextRequest, NextResponse } from 'next/server'

export const GET = async ( req: NextRequest ) => {

  const ratelimit = await protect( req , {
    rateLimit: 'loose',
    route: 'doc:slug get',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })

  try{
    const { slug } = await req.json()
    const docs = await Docs.findFirst({ where: { slug }})

    if ( !docs ) return NextResponse.json({ error: 'Documentation not found.'}, { status: 404 })

    return NextResponse.json( docs , {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to get documentations."}, {status: 400})
  }
}