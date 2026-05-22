'use client'
import { createContext, SetStateAction, useContext, useState } from "react"
// This context manages Ui states interactions like auto clicks and toggles

interface Variables {
  search: string
  transition: string
  allowTransition: boolean
  setSearch: React.Dispatch<SetStateAction<string>>
}

const Variable = createContext< Variables | undefined >( undefined )

export const VariableContext: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ search , setSearch ] = useState('')
  const [ allowTransition , setAllowTransition ] = useState(true)
  
  const transition = `transition-[0.${ allowTransition ? 3 : 0 }s]`

  return (
    <Variable.Provider value={{ search , transition , allowTransition , setSearch }}>
      {children}
    </Variable.Provider>
  )
}

export const useVariables = () => {
  const context = useContext( Variable )

  if ( !context ) throw new Error('useVariable must be used in a glass Variables Provider')

  return context
}