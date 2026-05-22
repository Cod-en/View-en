"use client"
import Link from "next/link"
import main from "./../../main.module.css"
import { useEffect, useState } from "react"
import { FirstCase } from "@/utils/functions"
import { useDocs } from "@/context/DocsContext"
import style from "./../../docs-help.module.css"
import { Docs as docs } from "../../../../types"
import { SearchBar } from "@/components/InputPack"
import { useRoutes } from "@/context/RouteProvider"
import { useVariables } from "@/context/VariableContext"
import { Linksvg, Searchsvg, loaderCircleSvg, Refreshsvg , renderDocs , Bugsvg, NetworkSvg, ReshuffleSvg } from "@/components/svgPack"

const Docs = () => {
  const { slug , setNotFound } = useRoutes()
  const [ search , setSearch ] = useState('')
  const [ related , setRelated ] = useState< docs[] >([])
  const { docs , error , fallback , loading , setRetry } = useDocs()
  const { setSupportType , docsBarToggled , setDocsBarToggled } = useVariables()
  const [ doc , setDocs ] = useState< docs | undefined >( docs.find( d => slug === d.slug ))

  const baseLinkStyles = "flex gap-2.5 items-center"

  const handleDocsSearch = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.value.replaceAll('  ', ' '); setSearch( value )
  }

  const smartTitle = () => {
    const focus = doc?.title || slug
    const words = focus.split('-')
    const start = words.slice( 0 , -1 ).join(' ')
    const end = start ? words.pop() : FirstCase(words.pop())
    return (
    <> {FirstCase(start)} <strong>{end}</strong> </>
  )}

  useEffect(()=>{
    let checked: docs[] = []
    const target = docs.find( d => slug === d.slug ) || doc
    if ( !loading && error && !target && !docs.length ) setRetry( v => !v )

    setDocs( target )
    setRelated( docs.filter( d => target?.category.map( category => {
      const inIt = d !== doc && d.category.includes( category )
      inIt && !checked.includes( d )
      inIt && checked.push( d ) // removes dupilcate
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
          <h2 className="text-[2em] font-bold logo-holder"> {renderDocs(slug)} { smartTitle() }</h2>
          <div>
            <button onClick={()=> setDocsBarToggled( v => !v )}> {ReshuffleSvg()} Toggle docs bar </button>
            <Link href='/docs'> Visit docs {Linksvg('BIG')} </Link>
          </div>
        </section>
      </section>

      <section className={style.page}>
        { !doc ? <div className='px-2.5 pb-10 pt-15 max-w-5xl flex flex-2 w-10/12 gap-25 flex-col min-h-100 justify-center items-center font-semibold'>
            <h2 className="flex flex-wrap gap-y-4 gap-x-10 text-[2.25em] text-center items-center">
              { loading ? loaderCircleSvg('BIG min-w-10 min-h-10') : NetworkSvg('BIG min-w-10 min-h-10')}
              { loading ? "Fetching docs pages." : "Could not find documentation." }
            </h2>
            <div className={' w-full flex gap-y-8 gap-x-2.5 justify-around max-w-200 flex-wrap'}>
              <p className='w-full flex gap-x-4 gap-y-6 flex-wrap items-center justify-evenly text-center font-medium'>
                { loading ? "Attempting to get documentations from server." :
                  error || `${FirstCase(slug)} is not found in the View-en docs titles or categories`}
              </p>
              <Link href='/support' onClick={()=> setSupportType('REPORT')} className={baseLinkStyles}>{Bugsvg()}<span>Report issue</span></Link>
              <Link href='/docs/terminologies' className={baseLinkStyles}>{Searchsvg()}<span>Terminologies</span></Link>
              { !doc && <button disabled={loading} className={baseLinkStyles} onClick={()=> setRetry( v => !v )}> { loading ? loaderCircleSvg('BIG') : Refreshsvg()} <span>Reload{loading ? 'ing ...' : '' }</span> </button>}
            </div>
          </div> : (
          <section className={style.main}>

          </section>
        )}

        <section className={`overflow ${style.nav} ${ docsBarToggled ? style.inView : '' }`}>
          
          <SearchBar value={ search } placeholder="Search from page" handleSearch={handleDocsSearch} />
              
          <p className="py-5 pl-2.5 font-semibold"> { doc ? 'In this page' : 'No content available.' }</p>
          <h2 className="pb-2.5 pl-2.5 font-semibold"> { related.length ?  "Similar" : "Other" } documentations </h2>
          { related.length ?
            related.map(( d: docs , i: number ) => (
                <Link href={d.slug} key={i} className="pl-2.5 opacity-75 hover:text-[var(--purple)!important]" style={{ fontWeight: 500 }}> {d.title} </Link>
            )) : fallback.map(( d: string , i: number ) => (
                d !== slug && <Link href={d} key={i} className="pl-2.5 opacity-75 hover:text-[var(--purple)!important]" style={{ fontWeight: 500 }}> {FirstCase(d)} </Link>
            ))}
        </section>
      </section>
    </>
  );
}

export default Docs
