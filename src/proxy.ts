import { NextRequest, NextResponse } from 'next/server'

export const config = {
  matcher: ['/api/:path*'],
}

export default function proxy(req: NextRequest) {
  const response = NextResponse.next()

  let deviceId = req.cookies.get('device_id')?.value

  if (!deviceId) {
    deviceId = crypto.randomUUID()

    response.cookies.set({
      path: '/',
      secure: true,
      httpOnly: true,
      value: deviceId,
      name: 'device_id',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 365,
    })
  }

  return response
}