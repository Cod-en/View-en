import { protect } from '@/utils/security'
import { User } from  '@/../prisma/models'
import { NextRequest, NextResponse } from 'next/server'

type Params = { params:  Promise<{ slug: string }> }

export const GET = async ( req: NextRequest, { params }: Params ) => {

  const ratelimit = await protect( req, {
    rateLimit: 'moderate',
    route: 'users:leafs:fetch',
  })

  // rate-limit prevent cyber API-abuse
  if ( ratelimit.error ) return NextResponse.json({ error: ratelimit.error } , { status: ratelimit.status })

  try{
    const token = ratelimit.token
    const { slug } = await params

    const user = await User.findUnique({ where: { name: slug }})

    const allow = user?.visible || token?.id === user?.id
    if ( !user ) return NextResponse.json({ error: 'User not found.' } , { status: 404 })

    const client = {
      id: user.id,
      icon: user.icon,
      name: user.name,
      type: user.type,
      about: user.about,
      media: user.media,
      subname: user.subname,
      visible: user.visible,
      provider: user.provider,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,


      tag: !allow ? null : user.tag,
      email: !allow ? null : user.email,
      status: !allow ? null : user.status,
    }

    return NextResponse.json( client , { status: 200 })
  } catch {
    return NextResponse.json({ error: 'Unexpected error ocurred Try again later.' }, { status: 500 })
  }
}