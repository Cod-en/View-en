"use client"
import { Docs as docs } from "../../types"
import { useContext , createContext, useState, useEffect, SetStateAction } from "react"

interface Docs {
  docs: docs[]
  error: string
  titles: Titles[]
  loading: boolean
  fallback: string[]
  setDocs: React.Dispatch<SetStateAction<docs[]>>
  setRetry: React.Dispatch<SetStateAction<boolean>>
  setTitles: React.Dispatch<SetStateAction<Titles[]>>
}

export type Titles = {
  slug: string
  title: string
  category: string[]
}

const Docs = createContext< Docs | undefined >( undefined )

export const DocsProvider = ({ children }: {children: React.ReactNode }) => {
  const fallback = ['co-editting', 'variations', 'glass', 'modules', 'learning', 'previewer', 'shortcuts', 'flags', 'terminologies', 'air' , 'integrations', 'devices']

  const [ error , setError ] = useState('')
  const [ first , setFirst ] = useState(true)
  const [ retry , setRetry ] = useState(false)
  const [ loading , setLoading ] = useState(true)
  const [ docs , setDocs ] = useState< docs[] >([])
  const [ titles , setTitles ] = useState< Titles[] >([])

  const getTitles = async () => {
    setError('')
    setLoading( true )
    try {
      const attempt = await fetch('/api/docs', {
        headers: { "Content-Type": "application/json" }
      })

      const contentType = attempt.headers.get('content-type')

      if (!contentType || !contentType.includes('application/json')) {
        setError('Failed to receive response. Restore internet connection and try again.')
        setLoading( false )
        return
      }

      const titles = await attempt.json()
      if (!attempt.ok) setError( titles.error || "Failed to get documentations." )
      else {
        setTitles( titles )
        localStorage.setItem('doc-titles', JSON.stringify({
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
    <Docs.Provider value={{ docs , titles , error , loading , fallback , setDocs , setTitles , setRetry }}>
      {children}
    </Docs.Provider>
  )
}

export const useDocs = () => {
  const context = useContext(Docs)

  if ( !context ) throw new Error("useDocs must be used in a Docs provider")
    
  return context
}