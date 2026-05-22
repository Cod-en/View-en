"use client"
import { Docs as docs } from "../../types"
import { useContext , createContext, useState, useEffect, SetStateAction } from "react"

interface Docs {
  docs: docs[]
  error: string
  loading: boolean
  fallback: string[]
  setRetry: React.Dispatch<SetStateAction<boolean>>
}

const Docs = createContext< Docs | undefined >( undefined )

export const DocsProvider = ({ children }: {children: React.ReactNode }) => {
  const fallback = ['co-editting', 'variations', 'glass', 'modules', 'learning', 'previewer', 'shortcuts', 'flags', 'terminologies', 'air' , 'integrations']

  const [ error , setError ] = useState('')
  const [ retry , setRetry ] = useState(false)
  const [ loading , setLoading ] = useState(true)
  const [ docs , setDocss ] = useState< docs[] >([])

  const getDocss = async () => {
    setError('')
    setLoading( true )
    try {
      const attempt = await fetch('/api/docs', {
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

      const docs = await attempt.json()
      if (!attempt.ok) setError( docs.error || "Failed to get docs pages." )
      else setDocss( docs )
      setLoading( false )
    } catch {
      setError("Unexpected error occured. Please restore internet connection and try again.")
    }
  }

  useEffect(()=> {
    getDocss()
  } , [ ])

  useEffect(()=> {
    getDocss()
  } , [ retry ])

  return (
    <Docs.Provider value={{ docs , error , loading , fallback , setRetry }}>
      {children}
    </Docs.Provider>
  )
}

export const useDocs = () => {
  const context = useContext(Docs)

  if ( !context ) throw new Error("useDocs must be used in a Docs provider")
    
  return context
}