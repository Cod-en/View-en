import { protect } from '@/utils/security'
import { NextRequest, NextResponse } from 'next/server'
import { Project, Projectmember } from  '@/../prisma/models'

type Params = { params:  Promise<{ slug: string }> }

export const GET = async ( req: NextRequest , { params } : Params  ) => {

  const ratelimit = await protect( req , {
    rateLimit: 'loose',
    route: 'leaf-members:fetch',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })

  try{
    const { slug } = await params
    const token = ratelimit.token

    if ( typeof slug !== 'string' ) return NextResponse.json({ error: 'Error ocurred. Try again later.' }, { status: 404 })

    const project = await Project.findUnique({ where: { subname: slug } })

    if ( !project ) return NextResponse.json({ error: 'Leaf not found.' }, { status: 404 })

    const { id , visible , ownerId } = project

    const members = await Projectmember.findMany({
      where: { projectId: id },
      orderBy: { joinedAt: "desc" }
    })

    const isMember = members.find( mem => mem.userId === token?.id )

    if ( !visible && !isMember && ownerId !== token?.id ) return NextResponse.json({ error: 'This leaf details is hidden by owner.' }, { status: 404 })

    return NextResponse.json( members?.length ? members : [] , {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to get project members."}, {status: 400})
  }
}
