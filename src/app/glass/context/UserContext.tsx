'use client'
import type { User as user } from './../types'
import { createContext, useContext } from "react" 
import { useUser as getUser } from "@/context/UserProvider"

interface User {
  error: string
  user: user | null
}

const User = createContext< User | undefined >( undefined )

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user , error } = getUser()
  
  return (
    <User.Provider value={{ user , error }}>
      {children}
    </User.Provider>
  )
}

export const useUser = () => {
  const context = useContext( User )

  if ( !context ) throw new Error('useUser must be used in a glass User Provider')

  return context
}