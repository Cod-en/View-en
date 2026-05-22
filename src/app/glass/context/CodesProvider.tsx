'use client'
import type { Code } from './../types'
import { useWorkSpace } from './WorkSpaces'
import { storage } from './../utils/storage' 
import { createContext , useContext , useEffect , useState } from "react"
// This context provides the glass with the projects code for a workspace ( default is an empty array )
// This is different from the codes in the leaves provider in that this is updated on changes whereas the leavesProvider codes is updated on translocation.

interface Code {
  code: Code[]
  loading: boolean
}

const Codes = createContext< Code | undefined >( undefined )

export const CodesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { activeWorkspace } = useWorkSpace()

  const id = activeWorkspace?.id
  const storageKey = `ws:codes${id}`

  const [ loading , setLoading ] = useState( false )
  const [ projectId , setProjectId ] = useState< string >( id )
  const [ codes , setCodes ] = useState( id ? ()=> storage.get( storageKey , []) : [])

  useEffect(()=>{
    setLoading( true )
    if ( projectId ) storage.set( `ws:codes${projectId}` , codes ) // auto-save current code to localStorage

    setProjectId( activeWorkspace?.id )
    setCodes(()=> storage.get( storageKey , []))
    setLoading( false )
  }, [ activeWorkspace ])

  return (
    <Codes.Provider value={{ codes , loading }}>
      {children}
    </Codes.Provider>
  )
}

export const useCodes = () => {
  const context = useContext( Codes )

  if ( !context ) throw new Error('useCodes must be used in a glass Code Provider')

  return context
}
