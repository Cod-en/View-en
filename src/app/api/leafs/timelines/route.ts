import { protect } from '@/utils/security'
import { NextRequest, NextResponse } from 'next/server'
import { Project, Projectmember, Projecttimeline } from  '@/../prisma/models'

type Params = { params:  Promise<{ slug: string }> }

export const GET = async ( req: NextRequest , { params }: Params  ) => {

  const ratelimit = await protect( req , {
    requireAuth: true,
    rateLimit: 'loose',
    route: 'leaf=timelines:fetch',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })

  try{
    const { slug } = await params
    const token = ratelimit.token!

    if ( typeof slug !== 'string' ) return NextResponse.json({ error: 'Error ocurred. Try again later.' }, { status: 404 })

    const project = await Project.findUnique({
      where: { subname: slug },
      select: { id: true , ownerId: true , visible: true }
    })

    if ( !project ) return NextResponse.json({ error: 'Leaf not found.' }, { status: 404 })
      
    const isMember = Projectmember.findFirst({
      where: { userId: token.id ?? '' , projectId: project.id }
    })

    const { id , visible , ownerId } = project
    if ( !visible && !isMember && ownerId !== token.id ) return NextResponse.json({ error: 'This leaf details is hidden by owner.' }, { status: 404 })

    const timelines = await Projecttimeline.findMany({
      where: { projectId: id },
      orderBy: { startedAt: "desc" }
    })

    return NextResponse.json( timelines?.length ? timelines : [] , {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to get project timleines."}, {status: 400})
  }
}
