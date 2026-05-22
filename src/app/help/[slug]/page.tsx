"use client"
import Link from "next/link"
import main from "@/app/main.module.css"
import { Help as helps } from "@/../types"
import { useEffect, useState } from "react"
import { FirstCase } from "@/utils/functions"
import style from "@/app/docs-help.module.css"
import { useHelp } from "@/context/HelpContext"
import { useUser } from "@/context/UserProvider"
import { SearchBar } from "@/components/InputPack"
import { useRoutes } from "@/context/RouteProvider"
import { useVariables } from "@/context/VariableContext"
import { Helpsvg, Linksvg, loaderCircleSvg, Refreshsvg , renderHelp , Bugsvg, NetworkSvg, ReshuffleSvg} from "@/components/svgPack"


const Help = () => {
  const { slug , setNotFound } = useRoutes()
  const [ search , setSearch ] = useState('')
  const [ related , setRelated ] = useState< helps[] >([])
  const { helps , error , loading , setRetry } = useHelp()
  const { setSupportType , helpBarToggled , setHelpBarToggled } = useVariables()
  const [ help , setHelp ] = useState< helps | undefined >( helps.find( h => slug === h.slug ))

  const baseLinkStyles = "flex gap-2.5 items-center"

  const handleHelpSearch = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.value.replaceAll('  ', ' '); setSearch( value )
  }

  const smartTitle = () => {
    const focus = help?.title || slug
    const words = focus.replaceAll(' ', '-').split('-')
    const start = words.slice( 0 , -1 ).join(' ')
    const end = start ? words.pop() : slug === 'faq' ? 'FAQ' : FirstCase(words.pop())
    return (
    <> {FirstCase(start)} <strong>{end}</strong> </>
  )}

  useEffect(()=>{
    let checked: helps[] = []
    const target = helps.find( h => slug === h.slug ) || help
    if ( !loading && error && !target && !helps.length && slug !== 'faq' ) setRetry( v => !v )

    setHelp( target )
    setRelated( helps.filter( h => target?.category.map( category => {
      const inIt = h !== help && h.category.includes( category )
      inIt && !checked.includes( h )
      inIt && checked.push( h ) // removes dupilcate
    })))

    if ( !target ) setNotFound( true )

    return () => {
      setNotFound( false )
    }
  }, [ ])

  return (
    <>
      <section className={main.hero} style={{ paddingBlock: "20px 0" }}>
        <section>
          <h2 className="text-[2em] font-bold logo-holder"> {renderHelp(slug)} { smartTitle() }</h2>
          <div>
            <button onClick={()=> setHelpBarToggled( v => !v )}> {ReshuffleSvg()} Toggle help bar </button>
            <Link href='/help'> Visit help {Linksvg('BIG')} </Link>
          </div>
        </section>
      </section>

      <section className={style.page}>
        { !help ? <div className='px-2.5 pb-10 pt-15 max-w-5xl flex flex-2 w-10/12 gap-25 flex-col min-h-100 justify-center items-center font-semibold'>
            <h2 className="flex flex-wrap gap-y-4 gap-x-10 text-[2.25em] text-center items-center">
              { loading ? loaderCircleSvg('BIG min-w-10 min-h-10') : NetworkSvg('BIG min-w-10 min-h-10')}
              { loading ? "Fetching help pages." : "Could not find help page." }
            </h2>
            <div className={' w-full flex gap-y-8 gap-x-2.5 justify-around max-w-200 flex-wrap'}>
              <p className='w-full flex gap-x-4 gap-y-6 flex-wrap items-center justify-evenly text-center font-medium'>
                { loading ? "Attempting to get help pages from server." :
                  error || `${FirstCase(slug)} is not found in the View-en help titles or categories`}
              </p>
              <Link href='/support' onClick={()=> setSupportType('REPORT')} className={baseLinkStyles}>{Bugsvg()}<span>Report issue</span></Link>
              <Link href='/help/faq' className={baseLinkStyles}>{Helpsvg()}<span>FAQ</span></Link>
              { !help && <button disabled={loading} className={baseLinkStyles} onClick={()=> setRetry( v => !v )}> { loading ? loaderCircleSvg('BIG') : Refreshsvg()} <span>Reload{loading ? 'ing ...' : '' }</span> </button>}
            </div>
          </div> : (
          <section className={style.main}>

          </section>
        )}

        <section className={`overflow ${style.nav} ${ helpBarToggled ? style.inView : '' }`}>
          
          <SearchBar value={ search } placeholder="Search from page" handleSearch={handleHelpSearch} />
              
          <p className="py-5 pl-2.5 font-semibold"> { help ? 'In this page' : 'No content available.' }</p>
          { related.length ? <h2 className="pb-2.5 pl-2.5 font-semibold"> Similar help pages </h2> : <></> }
          { related.length ?
            related.map(( h: helps , i: number ) => (
                <Link href={h.slug} key={i} className="pl-2.5 opacity-75 hover:text-[var(--purple)!important]" style={{ fontWeight: 500 }}> {h.title} </Link>
            )) : <></>}
        </section>
      </section>
    </>
  );
}

export default Help
