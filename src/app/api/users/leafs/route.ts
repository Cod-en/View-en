import { protect } from '@/utils/security'
import { Project } from  '@/../prisma/models'
import { NextRequest , NextResponse } from 'next/server'

export const GET = async ( req: NextRequest ) => {

  const ratelimit = await protect( req , {
    requireAuth: true, 
    route: 'leafs:fetch',
    rateLimit: 'moderate',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })

  try{
    const token = ratelimit.token!

    const project = await Project.findMany({
      where: { ownerId: token.id ?? '' },
      orderBy: { createdAt: "desc" }
    })

    if ( !project ) return NextResponse.json({ error: 'Leaf not found.' }, { status: 404 })

    return NextResponse.json( project , {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to get activity timelines."}, {status: 400})
  }
}
