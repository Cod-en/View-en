"use client"
import { usePathname } from "next/navigation"
import { classAdd, classRemove } from "../components/functions"
import { createContext, SetStateAction, useContext, useEffect, useState } from "react"

type docsThemeConfig = "enable" | "disable"

interface Themes {
  mode: string
  toggle: () => void
  docsTheme: docsThemeConfig
  setDocsTheme: React.Dispatch<SetStateAction< docsThemeConfig >>
}

export const ThemeContext = createContext< Themes | undefined >( undefined )

export const ThemeProvider: React.FC<{children: React.ReactNode}> = ({children}) =>{

  const route = usePathname().split('/')[1]
  const [ mode, setMode ] = useState( 'light' )
  const [ docsTheme, setDocsTheme ] = useState< docsThemeConfig >( 'enable' )

  const toggle = () => {
    const now = mode
    const next = now === 'light' ? 'dark' : 'light'

    setMode( next )
    classAdd( 'body' , next )
    classRemove( 'body' , now )
    localStorage.setItem('theme-mode', JSON.stringify( next ))
  }

  useEffect(()=>{
    if ( docsTheme === "enable" && route === "docs" ) classAdd('body', 'docs')
    else classRemove('body', 'docs')
  }, [ docsTheme , route ])

  useEffect(() =>{
    const now = localStorage.getItem('theme-mode')
    const theme = now ? JSON.parse(now) : "light"

    setMode( theme )
    classAdd( 'body' , theme )

    const keyListener = (e: KeyboardEvent) => {
      if ( e.altKey && e.key === 't' ) toggle()
    }

    window.addEventListener('keydown', keyListener )
    return () => window.removeEventListener('keydown', keyListener )
  }, [])

  return(
    <ThemeContext.Provider value={{ toggle , mode , docsTheme , setDocsTheme }}>
        {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => {
  const themes = useContext(ThemeContext)
  if (!themes) throw new Error(' Theme hook must be used in the Theme Provider.' )
  return themes
}