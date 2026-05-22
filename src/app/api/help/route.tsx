import { Help } from  '../../../../prisma/models'
import { NextRequest, NextResponse } from 'next/server'

export const GET = async ( req: NextRequest ) => {

  try{
    const help = await Help.findMany({
      orderBy: { createdAt: "desc" }
    })

    if ( !help || help.length === 0 ) return NextResponse.json([], { status: 200 })

    return NextResponse.json( help , {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to get help pages."}, {status: 400})
  }
}