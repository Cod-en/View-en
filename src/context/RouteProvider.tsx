"use client"
import Header from "@/components/Header"
import { useUser } from "./UserProvider"
import { useSession } from "next-auth/react"
import { FirstCase } from "@/utils/functions"
import Navbar from "@/components/navbar/navbar"
import LoadingBar from "@/components/LoadingBar"
import Footer, { BaseLeaf } from "@/components/Footer"
import { translateText } from "@/components/functions"
import { useParams, usePathname, useRouter } from "next/navigation"
import { LoadingPage, RestrictedPage } from "@/components/PageParts"
import { useContext , createContext, useState, useEffect, SetStateAction } from "react"

interface Route {
  end: string
  slug: string
  route: string
  paths: string[]
  routes: string[]
  setNotFound: React.Dispatch<SetStateAction<boolean>>
}

const Routes = createContext< Route | undefined >( undefined )

export const guestPaths = ['signin', 'signup', 'recover']
export const userPaths = [ 'leafs', 'profile', 'activity','dashboard']
export const generalPaths = ['', 'docs', 'help', 'plans', 'sights', 'support', 'recover', 'community', 'glass-playbox']

export const RouteProvider = ({ children }: {children: React.ReactNode }) => {
  const router = useRouter()
  const path = usePathname()
  const { user } = useUser()
  const { id } = useParams()
  const paths = path.split('/')
  const { status } = useSession()
  const rootpath = path.split('/')[1]
  const slug = typeof id !== 'string' ? '' : id

  const [ route , setRoute ] = useState(rootpath)
  const [ notFound , setNotFound ] = useState(false)
  const [ restricted , setRestricted ] = useState(false)
  const [ routes , setRoutes ] = useState< string[] >([ ])
  const [ end , setEnd ] = useState( id ? String( id ) : paths[paths.length - 1 ] )

  const handleRestricted = () => {
    if ( user && guestPaths.includes(rootpath)) setRestricted( true )
    else if ( !user && userPaths.includes(rootpath)) setRestricted( true )
    else setRestricted( false )
  }

  const changeMetaData = () => {
    let support: string
    const fallback = "Developers' solutions community"
    const rootPathChild = FirstCase(paths[2])
    
    support = FirstCase( rootpath ) || fallback
  
    if ( paths.length > 2 ) {
      if ( [ 'community' , 'views' , 'leaf' , 'api' ].includes(rootpath)) support = rootPathChild || fallback
      else support = `${support}${ rootPathChild ? ' - ' : '' }${rootPathChild}`
    }

    if ( notFound ) {
      if ( [ 'community' , 'views' , 'leaf' , 'api' ].includes(rootpath)) support = 'Not Found'
      else if ( paths.length > 2 ) support = `${FirstCase(rootpath)} - ${'Not Found'}`
      else support = 'Not Found'
    }

    if ( path === '/api/auth/error' ) support = "OAuth Error"
    if ( path === '/support/live' ) support = "Live Support"

    setTimeout(() => translateText( `View-en | ${ support }` , 'title') , 100 )
  }

  useEffect( handleRestricted , [ path , user ])

  useEffect( changeMetaData , [ path , notFound ])

  useEffect(()=> {
    setRoute(rootpath)
    setEnd( id ? String( id ) : paths.pop() || '' )
    setRoutes(( prev: string[] ) => [ ...prev , window.location.href ])
  }, [ path ])

  useEffect(()=> {
    changeMetaData()
    handleRestricted()
    setRoutes([ window.location.href ])

    router.prefetch('/')
    router.prefetch('/signin')
    router.prefetch('/dashboard')
  }, [])

  return (
    <Routes.Provider value={{ end , slug , paths , route , routes , setNotFound }}>
      <LoadingBar />
      { path === '/glass' ? children :
        <>
          <Header />
          <div className="root">
            <Navbar />
            <main>
              { restricted && !notFound ? (
                status === 'loading' ? <LoadingPage /> : <RestrictedPage scene={ user ? 'signed-in' : 'signed-out' } />
              ) :
                children
              }
              <Footer />
              <BaseLeaf loop className="footer-bottom-base-leaf" />
            </main>
          </div>
        </>
      }
    </Routes.Provider>
  )
}

export const useRoutes = () => {
  const context = useContext(Routes)

  if ( !context ) throw new Error("useRoutes must be used in a route provider")
    
  return context
}