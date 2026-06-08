import { protect } from '@/utils/security'
import { NextRequest, NextResponse } from 'next/server'
import { Acitivitytimeline, User } from  '@/../prisma/models'

type Params = { params:  Promise<{ slug: string }> }

export const GET = async ( req: NextRequest , { params }: Params ) => {

  const ratelimit = await protect( req , {
    rateLimit: 'moderate',
    route: 'users:activity:fetch',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })

  try{
    const token = ratelimit.token!
    const { slug } = await params

    const user = await User.findUnique({ where: { name: slug }})

    if ( !user ) return NextResponse.json({ error: 'User not found.' }, { status: 404 })

    const { id , visible } = user
    if ( !visible && id !== token?.id ) return NextResponse.json({ error: 'This user details is hidden by owner.' }, { status: 404 })

    const timelines = await Acitivitytimeline.findMany({
      where: { userId: id },
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json( timelines?.length ? timelines : [] , {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to get activity timeline."}, {status: 400})
  }
}
