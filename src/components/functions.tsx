'use client'

import { useEffect } from "react"
import { useRouter} from "next/navigation"
import { useRoutes } from "@/context/RouteProvider"

//Functions to be exported into other pages
//Note:  This is not a next file!


export const pick = ( focus: string ) => document.querySelector(focus) as HTMLElement

export const pickAll = ( focus: string ) => document.querySelectorAll(focus)

export const Add = ( e: Event , focus: string ) => {
  const target = e.target as HTMLElement | null
  target?.classList.add(focus)
}

export const Toggle = ( e: Event , focus: string ) => {
  const target = e.target as HTMLElement | null
  target?.classList.toggle(focus)
}

export function Click( focus: string ){
  pick(focus)?.click() 
}

export function classRemove( focus: string , newClass: string ){
  let factor = pick(focus)
  factor?.classList.remove(newClass)
}

export function classAdd( focus: string , newClass: string ){
  let factor = pick(focus)
  factor?.classList.add(newClass)
}

export function classToggle( focus: string , factorclass = 'isShown'){
  let factor = pick(focus)
  if( !factor ) return
  if (factor.classList.contains(factorclass)) factor.classList.remove(factorclass)
  else factor.classList.add(factorclass)
}

export function translateText( text: string , factor: string ){
  let y = pick(factor)
  if ( !y ) return
  y.innerText = text
}

export function animationTimeline( factor: HTMLElement , focusclass: string , distance: number , focus = factor){
    let scrolltop = window.scrollY
    let scrolltracker = pick('html')?.offsetHeight + distance - window.innerHeight - scrolltop
    let topping = factor?.offsetTop
    let screenbottom = pick('html')?.offsetHeight - topping
    if (scrolltracker <= screenbottom){
      focus.classList.add(focusclass)
  }
}

export function RemoveOtherClass( protect: string , focusClass: string , targetClass: string ){
  let protectedObj= pick(protect)
  let focusArray = document.querySelectorAll(targetClass)
  //remove special class from similar item in the DOM
  focusArray.forEach((i)=>{
    if ( i !== protectedObj) i.classList.remove(focusClass)
  })
}

export function RemoveLikeClass( e: Event , focusClass: string , targetClass: string ){
  let insideFocus = false
  let focusArray = document.querySelectorAll(targetClass)
  // Check if the target has the desired class attributes
  focusArray.forEach((i)=>{
    if(e.target === i){ return insideFocus = true}
  })
  //remove special class from similar item in the DOM
  if (insideFocus){
    focusArray.forEach((i)=>{
      if (e.target !== i) i.classList.remove(focusClass)
    })
  }
}

export function checkIncludes( e: Event, check: HTMLElement | Element ){
  const target = e.target as HTMLElement
  if ( !target || !check ) return false
  return check === target || check.contains(target)
}

export function RemoveAllClass( focusClass: string , targetClass: string ){
  let focusArray = pickAll(targetClass)
  //remove all class from similar item in the DOM
  focusArray.forEach( i => i.classList.remove(focusClass))
}

export function revAnimationTimeline( factor: Element , focusclass: string , top = 0, bottom = top , focus = factor){
    const end = window.innerHeight - bottom
    const scrolltracker = factor.getBoundingClientRect().y
    if (scrolltracker > top){
      focus.classList.remove(focusclass)
    } else if (scrolltracker <= top && scrolltracker > end ){
      focus.classList.add(focusclass)
    }
    else if (scrolltracker <= end ){
      focus.classList.remove(focusclass)
    }
}

export const scrollCheck = ( focus: string , parent: string , ancestor = parent, permit = 0 ) => {
  const par = pick(`.${parent}`)
  const focal = pick(`.${focus}`)
  const anc = pick(`#${ancestor}`) || pick(`.${ancestor}`)
  if (!anc || !par || !focal) return
  const b = par.offsetTop
  const a = anc.offsetTop
  const topH = a + b
  const scrollH = window.scrollY
  const parentH = par.offsetHeight
  const focusH = focal.offsetHeight
  const parstyles = window.getComputedStyle(par)
  const focalstyles = window.getComputedStyle(focal)
  const padTop = parseInt(focalstyles.paddingTop)
  const padDown = parseInt(focalstyles.paddingBottom)
  const parpadDown = parseInt(parstyles.paddingBottom)
  const excess = ( padTop + padDown ) / 2 + parpadDown
  const spacing = Math.abs(window.innerHeight - focusH) / 2
  const top = scrollH - topH - spacing - focusH + excess + window.innerHeight - permit
  if ( top > 0 && top + permit <= parentH - focusH - excess ){
    focal.style.top = `${top}px`
    focal.style.position = 'relative'
  } else  top < 0 ? focal.style.top = '0px' : focal.style.top = `${parentH - focusH - excess - permit }px`
}

export function Return ({ single = false }: { single?: boolean }) {
  const router = useRouter()
  const { routes } = useRoutes()
  
  useEffect(()=>{
    const history = window?.history || []
    
    const timeout = setTimeout(() => {
      const age = history?.length
      const length = routes.length
      const inIt = document.referrer?.startsWith( window.location.origin )
      
      if ( age > 1 && length > 1) {
      // when this is not the first history instance
        if ( single || ( inIt && length > 2 )) router.back() // if part of application
        else { // if the previous route is not part of my application
          if ( age < 3 ) router.push('/') // if the history has only two instances
          else window.history.go( -2 )
        }
      } else router.push('/') // if first instance
    }, 10000 )

    return ()=> clearTimeout( timeout );
  }, [])

  return <></>
}