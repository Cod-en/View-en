"use client"
import { useUser } from "@/context/UserProvider"
import { useContext , createContext, useEffect , useState, SetStateAction } from "react"

interface Variable {
  email: string
  isOrg: boolean
  support: string
  supportType: string
  smartShowing: string
  helpBarToggled: boolean
  docsBarToggled: boolean
  setEmail: React.Dispatch<SetStateAction<string>>
  setIsOrg: React.Dispatch<SetStateAction<boolean>>
  setSupport: React.Dispatch<SetStateAction<string>>
  setSupportType: React.Dispatch<SetStateAction<string>>
  setSmartShowing: React.Dispatch<SetStateAction<string>>
  setHelpBarToggled: React.Dispatch<SetStateAction<boolean>>
  setDocsBarToggled: React.Dispatch<SetStateAction<boolean>>
}

const Variables = createContext< Variable | undefined >( undefined )

export const VariableProvider = ({ children }: {children: React.ReactNode }) => {
  const { user } = useUser()
  const [ email , setEmail ] = useState('')
  const [ isOrg , setIsOrg ] = useState(false)
  const [ support , setSupport ] = useState('')
  const [ smartShowing , setSmartShowing ] = useState('')
  const [ supportType , setSupportType ] = useState('FEEDBACK')
  const [ helpBarToggled , setHelpBarToggled ] = useState(false)
  const [ docsBarToggled , setDocsBarToggled ] = useState(false)

  useEffect(()=>{
    if (!user) return
    setEmail( user.email || '' )
    setIsOrg( user.type === 'ORG' )
  }, [ user ])

  return (
    <Variables.Provider value={{ email , isOrg , support , smartShowing , supportType , helpBarToggled , docsBarToggled , setEmail , setIsOrg , setSupport , setSupportType  , setSmartShowing , setHelpBarToggled , setDocsBarToggled}}>
      { children }
    </Variables.Provider>
  )
}

export const useVariables = () => {
  const context = useContext(Variables)

  if ( !context ) throw new Error("useVariables must be used in a variable provider")
    
  return context
}