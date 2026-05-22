'use client'
import { createContext, useContext } from "react"
// This context provides the glass with the leafs ( projects ) currently available for a user

interface Leaf {

}

const Leafs = createContext< Leaf | undefined >( undefined )

export const LeavesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <Leafs.Provider value={{ }}>
      {children}
    </Leafs.Provider>
  )
}

export const useLeafs = () => {
  const context = useContext( Leafs )

  if ( !context ) throw new Error('useLeafs must be used in a glass Leaf Provider')

  return context
}