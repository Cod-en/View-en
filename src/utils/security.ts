import { NextApiRequest } from 'next'
import { Redis } from '@upstash/redis'
import { getToken } from 'next-auth/jwt'
import { NextRequest} from 'next/server'
import { Ratelimit } from '@upstash/ratelimit'

const redis = Redis.fromEnv()

const limiters = {
  strict: new Ratelimit({
    redis,
    analytics: true,
    limiter: Ratelimit.slidingWindow(5, '10 m'),
  }),

  moderate: new Ratelimit({
    redis,
    analytics: true,
    limiter: Ratelimit.slidingWindow(20, '10 m'),
  }),

  loose: new Ratelimit({
    redis,
    analytics: true,
    limiter: Ratelimit.slidingWindow(100, '10 m'),
  }),
}

type LimitType = keyof typeof limiters
type Request = NextRequest | NextApiRequest

type ProtectOptions = {
  route: string
  targetName?: string
  requireAuth?: boolean
  rateLimit?: 'strict' | 'moderate' | 'loose'
}

type RateLimitOptions = {
  ip?: string
  route: string
  userId?: string
  type?: LimitType
  deviceId?: string
  targetName?: string
  userName?: string | null
}

async function enforceRateLimit({
  ip,
  route,
  userId,
  deviceId,
  userName,
  targetName,
  type = 'moderate',
}: RateLimitOptions) {
  
  const keys = [
    ip && `${route}:ip:${ip}`,
    userId && `${route}:user:${userId}`,
    userName && `${route}:name:${userName.toLowerCase()}`,
    targetName && `${route}:target:${targetName.toLowerCase()}`,
    deviceId &&  `${route}:device:${deviceId}`,
  ].filter(Boolean) as string[]
  
  const results = await Promise.all(
    keys.map( key => limiters[type].limit(key))
  )

  const blocked = results.find(r => !r.success)

  if (blocked) return { success: false }
  return { success: true }
}

const isNextRequest = ( req: Request , key: 'headers' | 'cookies' ): req is NextRequest => {
  return typeof (req as NextRequest)[key]?.get === 'function'
}

const getDeviceId = ( req: Request ) => {
  // App Router
  if (isNextRequest( req , 'cookies')) return req.cookies.get('device_id')?.value

  // NextApiRequest
  return req.cookies?.device_id
}

const getIp = ( req: Request ) => {
  // App Router
  if (isNextRequest( req , 'headers' )) {
    const forwarded = req.headers.get('x-forwarded-for')
    return forwarded ? forwarded.split(',')[0].trim() : 'unknown'
  }

  // Pages Router / NextApiRequest
  const forwarded = req.headers['x-forwarded-for']

  if (Array.isArray(forwarded)) return forwarded[0]

  return forwarded?.split(',')[0] ?? req.socket?.remoteAddress ?? 'unknown'
}

export async function protect( req: Request , options: ProtectOptions ) {
  const token = await getToken({ req , secret: process.env.NEXTAUTH_SECRET })

  const noToken = !token || !token.id
  if ( options.requireAuth && noToken ) return { error: 'Unauthorized request declined' ,  status: 401 }

  const ip = getIp( req )
  const deviceId = getDeviceId( req )
  
  const rateLimit = await enforceRateLimit({
    ip,
    deviceId,
    route: options.route,
    userName: token?.name,
    type: options.rateLimit,
    userId: token?.id as string,
    targetName: options.targetName?? token?.name?? undefined,
  })

  if (!rateLimit.success) return { error: 'Too many attempts. Try again later.' , status: 429 }

  if (options.requireAuth && !token?.id) return { error: 'Unauthorized attempt' , status: 401 }

  return { token , error: '' }
}