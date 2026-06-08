"use client"
import { Helps as help } from "./../../types"
import { useContext , createContext, useState, useEffect, SetStateAction } from "react"

interface Help {
  helps: help[]
  error: string
  titles: Titles[]
  loading: boolean
  fallback: string[]
  setHelps: React.Dispatch<SetStateAction<help[]>>
  setRetry: React.Dispatch<SetStateAction<boolean>>
  setTitles: React.Dispatch<SetStateAction<Titles[]>>
}

export type Titles = {
  slug: string
  title: string
  category: string[]
}

const Help = createContext< Help | undefined >( undefined )

export const HelpProvider = ({ children }: {children: React.ReactNode }) => {
  const fallback = ['subscriptions', 'plans', 'start-up', 'interactions', 'services', 'leaf', 'about', 'security', 'terminologies', 'terms and policies']

  const [ error , setError ] = useState('')
  const [ first , setFirst ] = useState(true)
  const [ retry , setRetry ] = useState(false)
  const [ loading , setLoading ] = useState(true)
  const [ helps , setHelps ] = useState< help[] >([])
  const [ titles , setTitles ] = useState< Titles[] >([])

  const getTitles = async () => {
    setError('')
    setLoading( true )
    try {
      const attempt = await fetch('/api/help', {
        headers: { "Content-Type": "application/json" }
      })

      const contentType = attempt.headers.get('content-type')

      if (!contentType || !contentType.includes('application/json')) {
        setError('Failed to receive response. Restore internet connection and try again.')
        setLoading( false )
        return
      }

      const titles = await attempt.json()
      if (!attempt.ok) setError( titles.error || "Failed to get help titles." )
      else {
        setTitles( titles )
        localStorage.setItem('help-titles', JSON.stringify({
          titles,
          timeStamp: Date.now()
        }))
      }
      setLoading( false )
    } catch {
      setLoading(false)
      setError("Unexpected error occured. Please restore internet connection and try again.")
    }
  }

  const loadDB = () => {
    const db = localStorage.getItem('doc-titles')
    const obj = db ? JSON.parse(db) : { titles: [] , timestamps: 0 }

    const { timeStamps , titles } = obj
    return { timeStamps , titles }
  }

  const loadTitles = () => {
    const { timeStamps , titles } = loadDB()
    const outdated = Date.now() - timeStamps > 259200000
    if ( !outdated ) setTitles( titles )
    else getTitles()
  }

  useEffect(()=> {
    loadTitles()
    const { timeStamps } = loadDB()
    return () => localStorage.setItem('doc-titles', JSON.stringify({ titles , timeStamps }))
  }, [ ])

  useEffect(() => {
    if ( first ) setFirst(false)
    else getTitles()
  } , [ retry ])

  return (
    <Help.Provider value={{ helps , titles , error , loading , fallback , setHelps , setTitles, setRetry }}>
      {children}
    </Help.Provider>
  )
}

export const useHelp = () => {
  const context = useContext(Help)

  if ( !context ) throw new Error("useHelp must be used in a Help provider")
    
  return context
}