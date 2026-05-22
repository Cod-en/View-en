"use client"
import Header from "@/components/Header"
import Navbar from "@/components/Navbar"
import { useUser } from "./UserProvider"
import { FirstCase } from "@/utils/functions"
import LoadingBar from "@/components/LoadingBar"
import Footer, { BaseLeaf } from "@/components/Footer"
import { translateText } from "@/components/functions"
import { useParams, usePathname, useRouter } from "next/navigation"
import { useContext , createContext, useState, useEffect, SetStateAction } from "react"
import { useSession } from "next-auth/react"
import { LoadingPage, RestrictedPage } from "@/components/PageParts"

interface Route {
  slug: string
  route: string
  paths: string[]
  routes: string[]
  setNotFound: React.Dispatch<SetStateAction<boolean>>
}

const Routes = createContext< Route | undefined >( undefined )

export const RouteProvider = ({ children }: {children: React.ReactNode }) => {
  const { user } = useUser()
  const router = useRouter()
  const { id } = useParams()
  const path = usePathname()
  const paths = path.split('/')
  const { status } = useSession()
  const rootpath = path.split('/')[1]
  const guestPaths = ['signin', 'signup']
  const userPaths = [ 'leafs', 'settings', 'activity','dashboard']
  const generalPaths = ['', 'docs', 'help', 'plans', 'sights', 'support', 'recover', 'community', 'glass-playbox']

  const [ route , setRoute ] = useState(rootpath)
  const [ notFound , setNotFound ] = useState(false)
  const [ restricted , setRestricted ] = useState(false)
  const [ routes , setRoutes ] = useState< string[] >([ ])
  const [ slug , setSlug ] = useState( id ? String( id ) : paths[paths.length - 1 ] )

  const handleRestricted = () => {
    if ( generalPaths.includes(rootpath)) setRestricted( false )
    else if ( user && guestPaths.includes(rootpath)) setRestricted( true )
    else if ( !user && userPaths.includes(rootpath)) setRestricted( true )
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
    setSlug( id ? String( id ) : paths.pop() || '' )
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
    <Routes.Provider value={{ slug , paths , route , routes , setNotFound }}>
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