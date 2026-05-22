import { FAQ } from  '../../../../prisma/models'
import { NextRequest, NextResponse } from 'next/server'

export const GET = async ( req: NextRequest ) => {

  try{
    const faqs = await FAQ.findMany({
      orderBy: { createdAt: "desc" }
    })

    if ( !faqs || faqs.length === 0 ) return NextResponse.json([], { status: 200 })

    return NextResponse.json( faqs , {status: 200})
  }
  catch {
    return NextResponse.json({error: "Failed to get faqs."}, {status: 400})
  }
}