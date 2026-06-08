'use client'
import { useUser } from "./UserProvider"
import { useRoutes } from "./RouteProvider"
import { createContext, SetStateAction, useContext, useState } from "react"
import { Activitytimeline, Code, Collaborators, Orgmember, Project, Projectmember, Projecttimeline, User } from "@/../types"

interface Community {
  getLeafs: ({ slug , setError , setLoading } : fetchProps ) => Promise<Project[]>
  getUser: ({ slug , setError , setLoading } : fetchProps ) => Promise<User | null>
  getLeaf: ({ slug , setError , setLoading } : fetchProps ) => Promise<Project | null>
  getUserProperty: ({ key , slug , setError , setLoading } : fetchProp ) => Promise<TARGETS[]>
  getLeafProperty: ({ key , slug , setError , setLoading } : fetchProps ) => Promise<TARGETS[]>
}

type ORG = Orgmember
type MEMBER = Projectmember
type TIMELINE = Projecttimeline
type ACTIVITY = Activitytimeline

type setString = React.Dispatch<SetStateAction<string>>
type setBoolean = React.Dispatch<SetStateAction<boolean>>
type fetchProps = { key?: KEYS , slug?: string , setError: setString , setLoading: setBoolean }
type fetchProp = { key: KEY | 'orgs' , slug?: string , setError: setString , setLoading: setBoolean }

type KEYS = KEY | 'codes' | 'timelines'
type KEY = 'members' | 'activity' | 'collaborators'
type TARGETS = ORG | Code | MEMBER | ACTIVITY | TIMELINE | Collaborators

type TIES = {
  id: string,
  name: string
}

type Checks = {
  orgs: string[]
  codes: string[]
  leafs: string[]
  users: string[]
  members: string[]
  activity: string[]
  timelines: string[]
  collaborators: string[]
}

const CommunityContext = createContext< Community | undefined >( undefined )

export const CommunityProvider = ({ children }: { children: React.ReactNode }) => {
  const { route } = useRoutes()
  const inLeafs = route === 'leafs'
  const inCommunity = route === 'community'

  const { user , error , loading , setUser } = useUser()

  const [ orgs , setOrgs ] = useState<ORG[]>([])
  const [ ties , setTies ] = useState<TIES[]>([])
  const [ codes , setCodes ] = useState<Code[]>([])
  const [ users , setUsers ] = useState<User[]>([])
  const [ leafs , setLeafs ] = useState<Project[]>([])
  const [ members , setMembers ] = useState<MEMBER[]>([])
  const [ activity , setActivity ] = useState<ACTIVITY[]>([])
  const [ timelines , setTimelines ] = useState<TIMELINE[]>([])
  const [ collaborators , setCollaborators ] = useState<Collaborators[]>([])
  const [ nonExistent , setNonExistent ] = useState<Checks>({
    orgs: [] , codes: [], leafs: [], users: [], members: [], activity: [], timelines: [], collaborators: []
  })

  const addnonExistent = ( key: KEYS |'leafs' | 'users' | 'orgs' , value: string ) => setNonExistent( prev => {
    return { ...prev, [key]: [ ...prev[key] , value ] }
  })
  


  const getLeaf = async ({ slug , setError , setLoading } : fetchProps ) => {
    setError('')
    if ( !slug ) return
    if ( nonExistent.leafs.includes(slug)) return setError('Leaf not found.')
    if ( !user && inLeafs ) return setError('Sign in to access your leafs.')

    const leaf = leafs.find( leaf => leaf.subname === slug )
    
    if ( leaf ) return leaf
    else {
      setLoading(true)
      try {
        const attempt = await fetch(`/api/leafs/${slug}`, {
          headers: { "Content-Type": "application/json" }
        })

        const contentType = attempt.headers.get('content-type')

        if (!contentType || !contentType.includes('application/json')) {
          setError('Failed to receive response. Restore internet connection and try again.')
          setLoading(false)
          return
        }

        const leaf = await attempt.json()
        if (!attempt.ok) {
          const error = leaf.error
          setError( error || "Failed to get leaf.")
          if ( error === 'Leaf not found.' ) addnonExistent( 'leafs' , slug )
        } else setLeafs( prev => [ ...prev , leaf ])
        setLoading(false)
        return attempt.ok ? leaf : null
      } catch {
        setLoading(false)
        setError("Unexpected error occured. Please restore internet connection and try again.")
      }
    }
  }

  const getUser = async ({ slug , setError , setLoading } : fetchProps ) => {
    setError('')
    if ( !slug ) return user
    if ( slug === user?.subname ) return user
    if ( nonExistent.users.includes(slug)) return setError('User not found.')
    if ( !user && !inCommunity ) return setError('Sign in to access your details.')

    const client = users.find( client => client.subname === slug )
    
    if ( client ) return client
    else {
      setLoading(true)
      try {
        const attempt = await fetch(`/api/users/${slug}`, {
          headers: { "Content-Type": "application/json" }
        })

        const contentType = attempt.headers.get('content-type')

        if (!contentType || !contentType.includes('application/json')) {
          setError('Failed to receive response. Restore internet connection and try again.')
          setLoading(false)
          return
        }

        const client = await attempt.json()
        if (!attempt.ok) {
          const error = client.error
          setError( error || "Failed to get user.")
          if ( error === 'User not found.' ) addnonExistent( 'users' , slug )
        } else {
          const notGood = error && !loading
          const isUser = client.id === user?.id
          
          if ( !notGood && isUser ) return
          if ( notGood && isUser ) setUser( client )
          else setUsers( prev => [ ...prev , client ])
          setTies( prev => [ ...prev , { id: client.id , name: client.subname } ])
        }
        setLoading(false)
        return attempt.ok ? client : null
      } catch {
        setLoading(false)
        setError("Unexpected error occured. Please restore internet connection and try again.")
      }
    }
  }

  const getLeafs = async ({ slug , setError , setLoading } : fetchProps ) => {
    setError('')
    if ( !inLeafs ) return []
    if ( !user && !slug ) {
      setError('Sign in to access your leafs.')
      return []
    }

    const client = ties.find( tie => tie.name === slug || !tie.name )

    const leaf = leafs.filter( leaf => leaf.ownerId === ( slug === user?.subname ? user?.id : client?.id ))
    
    if ( leaf.length ) return leaf
    else {
      setLoading(true)
      try {
        // send in existing projects ids to prevent duplication
        const attempt = await fetch(`/api/users${ slug ? `/${slug}` : ''}/leafs`, {
          headers: { "Content-Type": "application/json" }
        })

        const contentType = attempt.headers.get('content-type')

        if (!contentType || !contentType.includes('application/json')) {
          setError('Failed to receive response. Restore internet connection and try again.')
          setLoading(false)
          return []
        }

        const leafs = await attempt.json()
        if (!attempt.ok) setError( leafs.error || "Failed to get leafs.")
        else {
          const tag = slug ?? user?.subname ?? ''
          const tie = { id: leafs[0].ownerId , name: tag }
          setTies( prev => [ tie , ...prev.filter( t => t.id !== tie.id) ])
          setLeafs( prev => [ ...prev , ...leafs.filter(( kid: Project )=> !prev.includes(kid)) ])
          setLoading(false)
        }
        return attempt.ok ? leafs as Project[] : []
      } catch {
        setError("Unexpected error occured. Please restore internet connection and try again.")
        setLoading(false)
        return []
      }
    }
  }

  const getLeafProperty = async ({ key , slug , setError , setLoading } : fetchProps ) => {
    if ( !key ) return []
    const getTools = ( key: KEYS | 'orgs' ) => {
    return key === 'codes' ? { arr: codes , func: setCodes }
        : key === 'members' ? { arr: members , func: setMembers }
        : key === 'activity' ? { arr: activity , func: setActivity }
        : key === 'timelines' ? { arr: timelines , func: setTimelines }
        : key === 'collaborators' ? { arr: collaborators , func: setCollaborators } : null
    }

    setError('')
    const target = getTools(key)?.arr
    const setTarget = getTools(key)?.func

    if ( !slug || !target || !setTarget ) return []
    if ( nonExistent.leafs.includes(slug)) return setError('Leaf not found.')
    if ( !user && inLeafs ) return setError('Sign in to access your leafs.')

    const leaf = leafs.find( leaf => leaf.subname === slug )
    const object = target.filter( obj => obj.projectId === leaf?.id )
    
    if ( !leaf?.visible && !inLeafs ) setError('Leaf details are hidden by user.')
    if ( nonExistent[key].includes(slug)) return []
    if ( object.length ) return object
    else {
      setLoading(true)
      try {
        const attempt = await fetch(`/api/leafs/${key}/${slug}`, {
          headers: { "Content-Type": "application/json" }
        })

        const contentType = attempt.headers.get('content-type')

        if (!contentType || !contentType.includes('application/json')) {
          setError('Failed to receive response. Restore internet connection and try again.')
          setLoading(false)
          return []
        }

        const result = await attempt.json()
        if (!attempt.ok) setError( result.error || `Failed to get ${key}.`)
        else {
          if ( !result.length ) addnonExistent( key , slug ) 
          else setTarget(( prev: TARGETS[] )=> [ ...prev , ...result.filter(( kid: TARGETS )=> !prev.includes(kid)) ])
        }
        setLoading(false)
        return attempt.ok ? result : []
      } catch {
        setLoading(false)
        setError("Unexpected error occured. Please restore internet connection and try again.")
      }
    }
  }

  const getUserProperty = async ({ key , slug , setError , setLoading } : fetchProp ) => {
    const getTools = ( key: KEYS | 'orgs' ) => {
      return key === 'orgs' ? { arr: orgs , func: setOrgs }
        : key === 'members' ? { arr: members , func: setMembers }
        : key === 'activity' ? { arr: activity , func: setActivity }
        : key === 'collaborators' ? { arr: collaborators , func: setCollaborators } : null
    }

    setError('')
    const target = getTools(key)?.arr
    const setTarget = getTools(key)?.func

    const tag = slug ?? user?.subname ?? ''
    if ( !target || !setTarget ) return []
    if ( nonExistent.users.includes(tag)) return setError('User not found.')
    if ( !user && !inCommunity ) return setError('Sign in to access your details.')

    const client = users.find( tie => tie.subname === tag )
    const asOrg = client?.type === 'ORG' && key === 'orgs'
    const object = target.filter( obj => asOrg ? obj.orgId === client?.id : obj.userId === client?.id )
    
    if ( !client?.visible && inCommunity ) setError('User details are hidden by user.')
    if ( nonExistent[key].includes(tag)) return []
    if ( object.length ) return object
    else {
      setLoading(true)
      try {
        const attempt = await fetch(`/api/users${ slug ? `/${slug}` : '' }/${key}`, {
          headers: { "Content-Type": "application/json" }
        })

        const contentType = attempt.headers.get('content-type')

        if (!contentType || !contentType.includes('application/json')) {
          setError('Failed to receive response. Restore internet connection and try again.')
          setLoading(false)
          return []
        }

        const result = await attempt.json()
        if (!attempt.ok) setError( result.error || `Failed to get ${key}.`)
        else {
          if ( !result.length ) addnonExistent( key , tag )
          else setTarget(( prev: TARGETS[] )=> [ ...prev , ...result.filter(( kid: TARGETS )=> !prev.includes(kid)) ])
        }
        setLoading(false)
        return attempt.ok ? result : []
      } catch {
        setLoading(false)
        setError("Unexpected error occured. Please restore internet connection and try again.")
      }
    }
  }

  return (
    <CommunityContext.Provider value={{ getLeafs , getLeaf , getUser , getLeafProperty , getUserProperty }}>
      { children }
    </CommunityContext.Provider>
  )
}

export function useCommunity() {
  const context = useContext(CommunityContext);
  
  if (!context) throw new Error('useCommunity must be used within an CommunityContext');
  
  return context;
}
