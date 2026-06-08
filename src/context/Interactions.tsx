"use client"
import main from "./../app/main.module.css"
import faq from "./../app/faq/faq.module.css"
import authStyles from "./../app/(auth)/auth.module.css"
import { useContext, createContext, useEffect } from "react"
import { pick, pickAll, checkIncludes, classRemove } from "@/components/functions"

interface Interaction {
}

const Interactions = createContext<Interaction | undefined>(undefined)

export const InteractionProvider = ({ children }: { children: React.ReactNode }) => {

  useEffect(() => {
    const handleTouch = (e: PointerEvent) => {

      const clearDirect = (a: string, b: string) => {
        pickAll(a).forEach(focus => {
          if (!checkIncludes(e, focus)) focus.classList.remove(b)
        })
      }

      const clearRelativeStyle = (a: string, b: string, c: string = 'active') => {
        const clickedA = checkIncludes(e, pick(a))
        const clickedB = [...pickAll(b)].some( focus => checkIncludes(e, focus ))
        if (!clickedA && !clickedB) classRemove(a, c)
      }

      clearDirect(`#main-nav menu`, 'active')
      clearDirect(`.${main.filter} menu`, main.active)
      clearDirect(`.${main.filters} menu`, main.active)
      clearDirect(`.${authStyles.contact} menu`, authStyles.active)

      clearRelativeStyle(`.${faq.nav}`, `.${faq.ask} button` , faq.inView )
      clearRelativeStyle(`.${faq.search} .${faq.div}`, `.${faq.search} span button` , faq.active )
      
      clearRelativeStyle('#user-nav', 'header .actions')
      clearRelativeStyle('#guest-nav', 'header .actions')
      clearRelativeStyle('#notification-nav', 'header .actions')
      if ( window.innerWidth < 900 && !checkIncludes( e , pick('header .actions#menu'))) clearRelativeStyle( 'nav', 'header .actions', 'inView')
    }
    window.addEventListener('click', handleTouch)
    return () => window.removeEventListener('click', handleTouch)
  }, [])

  return (
    <Interactions.Provider value={{}}>
      {children}
    </Interactions.Provider>
  )
}

export const useInteractions = () => {
  const context = useContext(Interactions)

  if (!context) throw new Error("useInteractions must be used in a route provider")

  return context
}