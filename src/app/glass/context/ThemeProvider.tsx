'use client'
import { createContext, useContext } from "react"
// This context provides themes and colouring for the workspace

interface Theme {

}

const Themes = createContext< Theme | undefined >( undefined )

export const ThemesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <Themes.Provider value={{ }}>
      {children}
    </Themes.Provider>
  )
}

export const useThemes = () => {
  const context = useContext( Themes )

  if ( !context ) throw new Error('useThemes must be used in a glass Theme Provider')

  return context
}