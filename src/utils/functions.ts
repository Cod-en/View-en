// a sequel of the components/function
// list od=f functions usable o server and client-side
import { format } from "date-fns";

export const year = new Date().getFullYear();

export function newDate () {
  return format(new Date(), "do MMMM, yyyy")
}

export function UpperCase( focus?: string ){
  if (!focus) return ''
  return `${focus.toLocaleUpperCase()}`
}

export function LowerCase( focus?: string ){
  if (!focus) return ''
  return `${focus.toLocaleLowerCase()}`
}

export function FirstCase( focus?: string ){
  if (!focus) return ''
  const a = typeof(focus[0]) === 'string' ? focus[0].toLocaleUpperCase() : focus[0] || ''
  const b = focus.toLocaleLowerCase().slice(1)
  return `${a}${b}`
}

export function onTime ( focus: string | Date , allowance: number = 0 ) {
  
  // Compute expiration time safely (no timezone issues)
  // createdAt is stored as UTC in MongoDB by default
  const nowUTC = Date.now(); // also UTC
  const forceString = String(focus)
  const createdAtUTC = new Date(forceString).getTime();
  const expiryUTC = createdAtUTC + allowance * 60 * 1000;

  return expiryUTC > nowUTC // return if isOnTime
}
