"use client"
import { Help as help } from "./../../types"
import { useContext , createContext, useState, useEffect, SetStateAction } from "react"

interface Help {
  error: string
  helps: help[]
  loading: boolean
  fallback: string[]
  setRetry: React.Dispatch<SetStateAction<boolean>>
}

const Help = createContext< Help | undefined >( undefined )

export const HelpProvider = ({ children }: {children: React.ReactNode }) => {
  const fallback = ['subscriptions', 'plans', 'start-up', 'interactions', 'services', 'leaf', 'about', 'security', 'terminologies', 'terms and policies']

  const [ error , setError ] = useState('')
  const [ retry , setRetry ] = useState(false)
  const [ loading , setLoading ] = useState(true)
  const [ helps , setHelps ] = useState< help[] >([])

  const getHelps = async () => {
    setError('')
    setLoading( true )
    try {
      const attempt = await fetch('/api/help', {
        headers: {
          "Content-Type": "application/json"
        }
      })

      const contentType = attempt.headers.get('content-type')

      if (!contentType || !contentType.includes('application/json')) {
        setError('Failed to receive response. Restore internet connection and try again.')
        setLoading( false )
        return
      }

      const help = await attempt.json()
      if (!attempt.ok) setError( help.error || "Failed to get help pages." )
      else setHelps( help )
      setLoading( false )
    } catch {
      setError("Unexpected error occured. Please restore internet connection and try again.")
    }
  }

  useEffect(()=> {
    getHelps()
  } , [ ])

  useEffect(()=> {
    getHelps()
  } , [ retry ])

  return (
    <Help.Provider value={{ helps , error , loading , fallback , setRetry }}>
      {children}
    </Help.Provider>
  )
}

export const useHelp = () => {
  const context = useContext(Help)

  if ( !context ) throw new Error("useHelp must be used in a Help provider")
    
  return context
}