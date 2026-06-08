import { protect } from '@/utils/security'
import { History } from  '../../../../prisma/models'
import { NextResponse , NextRequest } from 'next/server'

export const GET = async (req: NextRequest) => {
  const ratelimit = await protect( req , {
    requireAuth: true,
    rateLimit: 'moderate',
    route: 'history:get',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error }, { status: ratelimit.status })

  try{
    const token = ratelimit.token!

    const history = await History.findMany({
      where: { userId: token.id ?? '' },
      orderBy: { createdAt: "desc" }
    })

    if (!history || history.length === 0) return NextResponse.json([], { status: 200 })

    return NextResponse.json( history , {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to fetch notifications."}, {status: 400})
  }
}