import { protect } from '@/utils/security'
import { Collaborators } from  '@/../prisma/models'
import { NextRequest, NextResponse } from 'next/server'

export const GET = async ( req: NextRequest ) => {

  const ratelimit = await protect( req , {
    requireAuth: true,
    rateLimit: 'moderate',
    route: 'user:collabs:fetch',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })

  try{
    const token = ratelimit.token!

    const collaborations = await Collaborators.findMany({
      where: { userId: token.id ?? '' },
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json( collaborations?.length ? collaborations : [] , {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to get collaborations."}, {status: 400})
  }
}
