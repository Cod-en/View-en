import { protect } from '@/utils/security'
import { Orgmember, User } from  '@/../prisma/models'
import { NextRequest, NextResponse } from 'next/server'

export const GET = async ( req: NextRequest ) => {

  const ratelimit = await protect( req , {
    requireAuth: true,
    rateLimit: 'moderate',
    route: 'user:org:fetch',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })

  try{
    const token = ratelimit.token!

    const user = await User.findUnique({ where: { id: token.id ?? '' }})

    if ( !user ) return NextResponse.json({ error: 'User not found.' }, { status: 404 })

    const isOrg = user.type === 'ORG'
    const members = await Orgmember.findMany({
      where: { [`${ isOrg ? 'user' : 'org'}Id`]: token.id ?? '' },
      orderBy: { joinedAt: "desc" }
    })

    return NextResponse.json( members?.length ? members : [] , {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to get participating projects."}, {status: 400})
  }
}
