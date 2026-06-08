"use client"
import { docs , faq } from "./navbar"
import { SetStateAction } from "react"
import { classAdd } from "../functions"
import { LowerCase } from "@/utils/functions"
import { isSameDay, isSameWeek, isSameMonth, isSameYear } from "date-fns"

type updates = {
  type: string
  class: string
  subject: string
  content: string | string[]
  createdAt?: undefined | Date
}

type activities = updates & { status: string }
type notifications = updates & { read: boolean }
type Activity =  notifications | activities

export const changeSmartShowing = ( a: string , setSmartShowing: React.Dispatch<SetStateAction<string>> ) => {
  classAdd('nav', 'inView')
  setTimeout(()=>setSmartShowing( a ), 10 )
}

export const searchDocs = ( search: string , docs: docs[] ) => {
  let checked: docs[] = []
  const value = LowerCase(search)
  const direct  = docs.filter( d => LowerCase(d.title).includes(value))
  const indirect  = docs.filter( d => {
    const free = !direct.includes(d) && !checked.includes( d )
    const inIt = d.category.find( cat => LowerCase(cat).includes(value))
    if ( inIt && free ) checked.push( d ) // removes duplicates
  })

  return [ ...direct, ...indirect ]
}

export const searchFaq = ( text: string , faqs: faq[] ) => {
  const checked: faq[] = []
  const value = LowerCase(text)
  const indirect = faqs.filter( faq => {
    const ques = LowerCase(faq.question)
    if ((ques.includes(value) || value.includes(ques)) && faq.answer ) return faq
  })

  const direct = faqs.filter( faq => {
    const ques = LowerCase(faq.question)
    if ((ques.includes(value) || value.includes(ques)) && faq.answer ) return faq
  })

  const all = [ ...direct , ...indirect ]
  all.filter( faq => {
    if (!checked.find( f => f.question === faq.question)) checked.push(faq)
  })
  return checked
}

export const generalSearch = (
  rev: boolean,
  type: string,
  date: string,
  search: string,
  classes: string,
  searched: boolean,
  activities: Activity[] | undefined,
  state: 'notifications' | 'activity',
  read?: string,
  status?: string ) => {
  const now = Date.now()
  const preserved = activities

  const getType = ( obj: Activity , state: 'notifications' | 'activity' ): obj is notifications => {
    return state === 'notifications'
  }
  
  if ( status ) activities = activities?.filter( n =>{
    const typeMatch =  getType( n , state )
    if ( !typeMatch ) return n.status.includes(status)
  })
  if ( read ) activities = activities?.filter( n => {
    const typeMatch =  getType( n , state )
    if ( typeMatch ) return read === 'Read' ? n.read : !n.read
  })

  if ( type ) activities = activities?.filter( n => LowerCase(n.type).includes(LowerCase(type)))
  if ( classes ) activities = activities?.filter( n => LowerCase(n.class).includes(LowerCase(classes)))
  if ( search ) activities = activities?.filter( n => {
    if ( typeof n.content === 'string' ) LowerCase(n.content).includes(LowerCase(search))
    else n.content.find( ctx => LowerCase(ctx).includes(LowerCase(search)))
  })
  if ( date ) {
    if ( date === 'Today' ) activities = activities?.filter( n => n?.createdAt && isSameDay( now , n?.createdAt ))
    if ( date === 'This week' ) activities = activities?.filter( n => n?.createdAt && isSameWeek( now , n?.createdAt ))
    if ( date === 'This month' ) activities = activities?.filter( n => n?.createdAt && isSameMonth( now , n?.createdAt ))
    if ( date === 'This year' ) activities = activities?.filter( n => n?.createdAt && isSameYear( now , n?.createdAt ))
  }  
  if ( rev && searched ) activities = preserved?.filter( n => !activities?.includes(n))

  return activities
}