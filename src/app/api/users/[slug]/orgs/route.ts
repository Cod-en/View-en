import { protect } from '@/utils/security'
import { Orgmember, User } from  '@/../prisma/models'
import { NextRequest, NextResponse } from 'next/server'

type Params = { params:  Promise<{ slug: string }> }

export const GET = async ( req: NextRequest , { params } : Params ) => {

  const ratelimit = await protect( req , {
    route: 'org:fetch',
    rateLimit: 'moderate',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })

  try{
    const token = ratelimit.token!
    const { slug } = await params

    const user = await User.findUnique({ where: { name: slug }})

    if ( !user ) return NextResponse.json({ error: 'User not found.' }, { status: 404 })

    const { id , visible } = user
    if ( !visible && id !== token?.id ) return NextResponse.json({ error: 'This leaf details is hidden by owner.' }, { status: 404 })

    const isOrg = user.type === 'ORG'
    const members = await Orgmember.findMany({
      where: { [`${ isOrg ? 'user' : 'org'}Id`]: id },
      orderBy: { joinedAt: "desc" }
    })

    return NextResponse.json( members?.length ? members : [] , {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to get participating projects."}, {status: 400})
  }
}
