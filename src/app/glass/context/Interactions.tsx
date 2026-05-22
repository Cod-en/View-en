'use client'
import { useEffect } from "react"
import glass from './../glass.module.css'
import { checkIncludes, classRemove, pick, pickAll } from '../components/functions'
// This context manages Ui states interactions like auto clicks and toggles

export const Interactions: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  
  useEffect(()=>{
    const removeDropDowns = ( e: PointerEvent ) => {
      const clearDirect = (a: string, b: string) => {
        pickAll(a).forEach(focus => {
          if (!checkIncludes(e, focus)) focus.classList.remove(b)
        })
      }

      const clearRelative = (a: string, b: string, c: string = glass.active) => {
        const clickedA = checkIncludes(e, pick(a))
        const clickedB = [...pickAll(b)].some( focus => checkIncludes(e, focus ))
        if (!clickedA && !clickedB) classRemove(a, c)
      }

      clearRelative( `.${glass.searchbar}` , `.${glass.search}` )
    }

    window.addEventListener( 'click' , removeDropDowns )
    return ()=> window.removeEventListener( 'click' , removeDropDowns )
  }, [ ])

  return children
}
