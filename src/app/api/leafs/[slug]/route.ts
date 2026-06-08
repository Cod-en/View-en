import { protect } from '@/utils/security'
import { Project } from  '@/../prisma/models'
import { NextRequest, NextResponse } from 'next/server'

type Params = { params:  Promise<{ slug: string }> }

export const GET = async ( req: NextRequest , { params } : Params  ) => {

  const ratelimit = await protect( req , {
    route: 'leaf:fetch',
    rateLimit: 'moderate',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })

  try{
    const { slug } = await params

    if ( typeof slug !== 'string' ) return NextResponse.json({ error: 'Error ocurred. Try again later.' }, { status: 404 })

    const project = await Project.findUnique({ where: { subname: slug } })

    if ( !project ) return NextResponse.json({ error: 'Leaf not found.' }, { status: 404 })

    return NextResponse.json( project , {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to get activity timelines."}, {status: 400})
  }
}
