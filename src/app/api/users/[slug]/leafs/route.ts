import { protect } from '@/utils/security'
import { Project, User } from  '@/../prisma/models'
import { NextRequest , NextResponse } from 'next/server'

type Params = { params:  Promise<{ slug: string }> }

export const GET = async ( req: NextRequest , { params }: Params ) => {

  const ratelimit = await protect( req , {
    rateLimit: 'moderate',
    route: 'users:leafs:fetch',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })

  try{
    const token = ratelimit.token!
    const { slug } = await params

    const user = await User.findUnique({ where: { name: slug }})

    if ( !user ) return NextResponse.json({ error: 'User not found.' }, { status: 404 })
      
    const { id , visible } = user
    const allow = visible || id === token?.id

    const project = await Project.findMany({
      where: { ownerId: user.id },
      orderBy: { createdAt: "desc" },
      select: {
        icon: true,
        name: true,
        views: allow,
        subname: true,
        visible: true,
        ownerType: true,
      
        id: true,
        media: true,
        ownerId: true,
        createdAt: true,
        updatedAt: true,
        subscriptionsId: true,
        
        about: true,
        concept: true,
        lastRun: allow,
        allow,Mirror: true,
        
        tag: true,
        inMist: allow,
        expiry: allow,
        streak: allow,
      }
    })

    if ( !project ) return NextResponse.json({ error: 'Leaf not found.' }, { status: 404 })

    return NextResponse.json( project , {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to get activity timelines."}, {status: 400})
  }
}
