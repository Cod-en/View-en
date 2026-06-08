import { protect } from '@/utils/security'
import { NextRequest, NextResponse } from 'next/server'
import { Acitivitytimeline } from  '@/../prisma/models'

export const GET = async ( req: NextRequest ) => {

  const ratelimit = await protect( req , {
    requireAuth: true,
    rateLimit: 'moderate',
    route: 'user:activity:fetch',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })

  try{
    const token = ratelimit.token!

    const timelines = await Acitivitytimeline.findMany({
      where: { userId: token.id ?? '' },
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json( timelines?.length ? timelines : [] , {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to get activity timeline."}, {status: 400})
  }
}
