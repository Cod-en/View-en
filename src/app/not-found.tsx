"use client"
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Return } from '@/components/functions'
import { Ellipses } from '@/components/LoadingBar'
import { useRoutes } from '@/context/RouteProvider'
import { Searchsvg, GlobeSvg, Helpsvg, SupportSvg, loaderCircleSvg } from '../components/svgPack'

const NotFound = () => {
  const { setNotFound } = useRoutes()
  const [ time , setTime ] = useState(10)
  const notFoundLinkStyles = "flex gap-2.5 items-center"

  useEffect(()=>{
    setNotFound( true )
    const interval = setInterval(() => {
      if ( time > 1 ) setTime( t => Math.max( t - 1 , 1 ))
      else clearInterval(interval)
    } , 1000 )

    return ()=> {
      setNotFound(false)
      clearInterval( interval );
    }
  }, [])

  return (
    <>
      <Return single={true} />
      <div className='p-2.5 max-w-5xl min-h-[80vh] flex flex-1 w-10/12 gap-25 flex-col justify-center items-center font-semibold'>
        <h2 className="flex flex-wrap gap-y-4 gap-x-10 text-[2.25em] text-center items-center"> {Searchsvg('BIG min-w-10 min-h-10')} Page not found. </h2>
        <div className={' w-full flex gap-y-8 gap-x-4 justify-around max-w-80 flex-wrap'}>
          <p className='w-full text-center font-medium'>You might have entered a wrong url or clicked an expired button</p>
          <Link href='/community' className={notFoundLinkStyles}>{GlobeSvg()}<span>Community</span></Link>
          <Link href='/help' className={notFoundLinkStyles}>{Helpsvg()}<span>Help</span></Link>
          <Link href='/support' className={notFoundLinkStyles}>{SupportSvg('BIG')}<span>Support</span></Link>
        </div>
      </div>
      <div className='w-50 px-5 py-2 flex gap-2.5 right-15 bottom-15 items-center text-[15px] rounded-2xl bg-(--taint) font-semibold' style={{ zIndex: 2 , position: 'fixed' , boxShadow: 'rgba(0, 0, 0, 0.15) 0px 10px 15px -3px, rgba(0, 0, 0, 0.1) 0px 4px 6px -2px' }}> {loaderCircleSvg()} Redirecting in {time}s  <Ellipses /> </div>
    </>
  )
}

export default NotFound