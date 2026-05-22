"use client"
import Link from 'next/link'
import { ViewenLogo } from './Header'
import { Ellipses } from './LoadingBar'
import main from './../app/main.module.css'
import { useRouter } from 'next/navigation'
import { FirstCase } from '@/utils/functions'
import { useUser } from '@/context/UserProvider'
import { classRemove, classToggle, Return } from './functions'
import { SetStateAction, useEffect, useState } from 'react'
import { Backsvg, GlobeSvg, loaderCircleSvg, LogInSvg, LogoutSvg, Searchsvg } from './svgPack'

export const HomeLink = ({ children , className = '' }: { className?: string , children: React.ReactNode }) => {
  const { user } = useUser()
  return <Link href={user ? '/dashboard' : '/'} className={className}>{ children }</Link>
}

export function Back({ num = 1 , className = '' , style = {} }){
  const router = useRouter()
  const { user } = useUser()
  const routes = window.history
  const number = 0 - Math.abs(Number(num)) || -1 // always negative
  const handleBack = () => {
    if ( routes.length === 1 ) router.push('/')
    if ( routes.length < number * -1 ) {
      if (user) router.push('/dashboard')
      else router.push('/')
    } else routes.go( number )
  }
  return(
    <button style={style} onClick={handleBack} className={className}>{Backsvg()}<span>Back</span></button>
  )
}

export function FilterSet ({ query , fallback , setQuery , buttons , renderedSvg }: { query: string , fallback: string , setQuery: React.Dispatch<SetStateAction<string>> , buttons?: string[], renderedSvg: ( focus?: string ) => React.ReactNode }) {
  const id = fallback.split(' ').join('')
  return (
    <menu id={id}>
      <span onClick={()=>{ setQuery(''); classRemove(`#${id}`, main.active )}}> {renderedSvg(query)} </span>
      <span onClick={()=> classToggle(`#${id}`, main.active ) }> {query || fallback } </span>
      { buttons?.length ? (
        <div>
        { buttons.map(( btn: string , i: number ) => (
          <p onClick={()=> setQuery(btn)} key={i}> {renderedSvg(btn)} {FirstCase(btn)} </p>
        ))}
      </div>
      ) : <></> }
    </menu>
  )
}

export function LoadingPage () {
  const notFoundLinkStyles = "flex gap-2.5 items-center"

  return (
    <>
      <div className='p-2.5 min-h-[80vh] max-w-5xl flex flex-1 w-10/12 gap-25 flex-col justify-center items-center font-semibold'>
        <h2 className="flex flex-wrap gap-y-4 gap-x-10 text-[2.25em] text-center items-center">
          <ViewenLogo loop animate className='min-w-[120px!important] min-h-[120px!important]'/>
        </h2>
        <div className={' w-full flex gap-y-8 gap-x-4 justify-around max-w-80 flex-wrap'}>
          <p className='w-full text-center font-medium'>You might want to check out these pages while we authenticate your account state. </p>
          <Link href='/community' className={notFoundLinkStyles}>{GlobeSvg()}<span>Community</span></Link>
          <Link href='/help' className={notFoundLinkStyles}>{Searchsvg()}<span>Help</span></Link>
          <Link href='/support' className={notFoundLinkStyles}><ViewenLogo className='stale min-w-[24px!important] min-h-[24px!important] stroke-[currentColor!important]'/><span>Leafs</span></Link>
        </div>
      </div>
    </>
  )
}

export function RestrictedPage ({ scene = 'signed-in' }: { scene?: 'signed-in' | 'signed-out' }) {

  const router = useRouter()
  const [ time , setTime ] = useState(10)

  useEffect(()=>{
    const interval = setInterval(() => {
      if ( time > 1 ) setTime( t => Math.max( t - 1 , 1 ))
      else clearInterval(interval)
    } , 1000 )

    return ()=> {
      clearInterval( interval );
    }
  }, [])

  return (
    <>
      <Return single={true} />
      <div className='p-2.5 min-h-[80vh] max-w-5xl flex flex-1 w-10/12 gap-25 flex-col justify-center items-center font-semibold'>
        <h2 className="flex flex-wrap gap-y-4 gap-x-10 text-[2em] text-center items-center text-(--burn)">
          { scene === 'signed-in' ? LogoutSvg('min-w-15 min-h-15') : LogInSvg('min-w-15 min-h-15') }
          You have to sign { scene === 'signed-in' ? "out" : "in" } to access this page.
        </h2>
        <div className={' w-full flex gap-y-8 gap-x-4 justify-around max-w-80 flex-wrap'}>
          <p className='w-full text-center font-medium'>
            This page is restricted to only signed { scene === 'signed-in' ? "out" : "in" } users{ scene === 'signed-in' ? ' and guests' : '' }. </p>
        </div>
      </div>
      <div className='w-50 px-5 py-2 flex gap-2.5 right-15 bottom-15 items-center text-[15px] rounded-2xl bg-(--taint) font-semibold' style={{ zIndex: 2 , position: 'fixed' , boxShadow: 'rgba(0, 0, 0, 0.15) 0px 10px 15px -3px, rgba(0, 0, 0, 0.1) 0px 4px 6px -2px' }}> {loaderCircleSvg()} Redirecting in {time}s  <Ellipses /> </div>
    </>
  )
}