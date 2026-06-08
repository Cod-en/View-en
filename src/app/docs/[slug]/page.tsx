"use client"
import Link from "next/link"
import main from "./../../main.module.css"
import { useEffect, useState } from "react"
import { FirstCase } from "@/utils/functions"
import style from "./../../docs-help.module.css"
import { Docs as docs } from "../../../../types"
import { SearchBar } from "@/components/InputPack"
import { useRoutes } from "@/context/RouteProvider"
import { Titles, useDocs } from "@/context/DocsContext"
import { useVariables } from "@/context/VariableContext"
import { Linksvg, Searchsvg, loaderCircleSvg, Refreshsvg , renderDocs , Bugsvg, NetworkSvg, ReshuffleSvg } from "@/components/svgPack"

const Docs = () => {
  const [ error , setError ] = useState('')
  const { slug , setNotFound } = useRoutes()
  const [ search , setSearch ] = useState('')
  const [ retry , setRetry ] = useState(true)
  const [ related , setRelated ] = useState< Titles[] >([])
  const { setSupportType , docsBarToggled , setDocsBarToggled } = useVariables()
  const { docs , titles , fallback , setDocs , setTitles , setRetry: refetch , error: errors , loading: isLoading } = useDocs()
  
  const target =  docs.find( d => slug === d.slug )
  const loaded =  titles.find( d => slug === d.slug )
  const [ doc , setDoc ] = useState< docs | undefined >( target )
  const [ loading , setLoading ] = useState( target ? false : true )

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

  const getRelated = (doc: docs | undefined ) => {
    let checked: Titles[] = []
    const target = loaded || doc

    setRelated( titles.filter( d => target?.category.map( category => {
      const inIt = d !== doc && d.category.includes( category )
      inIt && !checked.includes( d ) && checked.push( d ) // removes dupilcate
    })))
  }

  const getDoc = async () => {
    if ( doc ) return
    else {
      setError('')
      setLoading( true )
      try {
        const attempt = await fetch(`/api/docs/${slug}`, {
          headers: { "Content-Type": "application/json" }
        })

        const contentType = attempt.headers.get('content-type')
        if (!contentType || !contentType.includes('application/json')) {
          setError('Failed to receive response. Restore internet connection and try again.')
          setNotFound( true )
          setLoading( false )
          return
        }

        const result = await attempt.json()
        if (!attempt.ok) {
          setNotFound( true )
          setError( result.error || "Failed to get documentations." )
        } else {
          setDoc( result )
          getRelated( result )
          setDocs( prev => [ result , ...prev.filter( d => d.id !== result.id )])
          if ( !loaded ) setTitles( prev => [{ slug , title: result.title , category: result.category } , ...prev ])
        }
        setLoading( false )
      } catch {
        setError("Unexpected error occured. Please restore internet connection and try again.")
      }
    }
  }

  useEffect(()=>{
    getDoc()
    getRelated(doc)
    if ( !isLoading && errors && !titles.length ) refetch( v => !v )
    return () => setNotFound( false )
  }, [ ])

  useEffect(() => {
    getDoc()
  } , [ retry ])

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
              { loading ? "Fetching documentation." : "Could not find documentation." }
            </h2>
            <div className={' w-full flex gap-y-8 gap-x-2.5 justify-around max-w-200 flex-wrap'}>
              <p className='w-full flex gap-x-4 gap-y-6 flex-wrap items-center justify-evenly text-center font-medium'>
                { loading ? "Attempting to get documentation from server." :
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
            related.map(( d: Titles , i: number ) => (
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
