import { protect } from '@/utils/security'
import { Projectmember } from  '@/../prisma/models'
import { NextRequest, NextResponse } from 'next/server'

export const GET = async ( req: NextRequest ) => {

  const ratelimit = await protect( req , {
    requireAuth: true,
    rateLimit: 'moderate',
    route: 'user:members:fetch',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })

  try{
    const token = ratelimit.token!

    const members = await Projectmember.findMany({
      where: { userId: token.id ?? '' },
      orderBy: { joinedAt: "desc" }
    })

    return NextResponse.json( members?.length ? members : [] , {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to get participating projects."}, {status: 400})
  }
}
