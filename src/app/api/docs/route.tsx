import { Docs } from  '../../../../prisma/models'
import { NextResponse } from 'next/server'

export const GET = async () => {

  try{
    const docs = await Docs.findMany({
      orderBy: { createdAt: "desc" }
    })

    if ( !docs || docs.length === 0 ) return NextResponse.json([], { status: 200 })

    return NextResponse.json( docs , {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to get documentations."}, {status: 400})
  }
}