import { protect } from '@/utils/security'
import { FAQ } from  '../../../../prisma/models'
import { NextRequest, NextResponse } from 'next/server'

export const GET = async ( req: NextRequest ) => {

  const ratelimit = await protect( req , {
    route: 'FAQ get',
    requireAuth: true,
    rateLimit: 'loose',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })
    
  try{
    const faqs = await FAQ.findMany({
      orderBy: { createdAt: "desc" }
    })

    if ( !faqs || faqs.length === 0 ) return NextResponse.json([], { status: 200 })

    return NextResponse.json( faqs , {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to get faqs."}, {status: 400})
  }
}