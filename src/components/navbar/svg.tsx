"use client"
import { checkmarkSvg, FlagSvg, Infosvg, BadgeSvg, SettingSvg, LogInSvg, dblChecksvg, Searchsvg, Padlocksvg, callSvg } from "../svgPack"


export const renderDateSvg = ( focus?: string ) => <svg></svg>

export const renderStatusSvg = ( focus?:string ) => {
  if ( focus === 'SUCCESS' ) return checkmarkSvg()
  if ( focus === 'FAILED' ) return FlagSvg()
  return Infosvg()
}

export const renderTypeSvg = ( focus?:string ) => {
  if (!focus) return BadgeSvg()
  if ( focus === 'PROFILE' ) return SettingSvg()
  if ( focus === 'LOGIN' ) return LogInSvg()
  return <svg></svg>
}

export const renderReadSvg = ( focus?:string ) => {
  if ( focus === 'Unread' ) return <svg className='m-0.5 max-w-4 max-h-4 bg-[currentColor] rounded-full'></svg>
  return dblChecksvg()
}

export const renderClassSvg = ( focus?:string ) => {
  if (!focus) return Searchsvg()
  if ( focus === 'RECOVERY' ) return Padlocksvg()
  if ( focus === 'REQUEST' ) return callSvg()
  if ( focus === 'SIGNUP' ) return LogInSvg()
  return <svg></svg>
}