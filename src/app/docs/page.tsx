"use client"
import Link from "next/link"
import { useState } from "react"
import main from "./../main.module.css"
import { useRouter } from "next/navigation"
import { FirstCase } from "@/utils/functions"
import { Docs as docs } from "../../../types"
import { useDocs } from "@/context/DocsContext"
import { SearchBar } from "@/components/InputPack"
import { useVariables } from "@/context/VariableContext"
import { checkmarkSvg, Linksvg, GlobeSvg, loaderCircleSvg, Refreshsvg , renderDocs, Bugsvg, Booksvg, BigBookSvg, AppSvg, Devsvg, Rocketsvg, ArrowSvg, Searchsvg } from "@/components/svgPack"

const Docs = () => {
  const router = useRouter()
  const [ doc , setDocs ] = useState('')
  const { setSupportType } = useVariables()
  const [ seen , setSeen ] = useState(false)
  const [ context , setContext ] = useState< docs[] >([])
  const { docs , error , loading , fallback , setRetry } = useDocs()

  const baseLinkStyles = "flex gap-2.5 items-center"

  const handleNew = () => router.push( '/docs/learning' )

  const handleDocsSearch = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.value.replaceAll('  ', ' '); setDocs( value )
    if ( !value ) {
      setSeen(false)
      setContext([])
      return
    }
    let checked: docs[] = []
    const direct  = docs.filter( d => d.title.toLocaleLowerCase().includes(doc.toLocaleLowerCase()))
    const indirect  = docs.filter( d => {
      const inIt = !direct.includes(d)
      inIt && !checked.includes( d ) && d.category.includes(doc.toLocaleLowerCase())
      inIt && checked.push( d ) // removes duplicates
    })

    setContext([ ...direct , ...indirect ])
    setSeen( direct.length > 0 && indirect.length > 0 )
  }

  return (
    <>
      <section className={main.hero}>
        <section>
          <h2 className="text-[2em] font-bold logo-holder"> View-en<strong> Docs </strong> </h2>
          <p className="flex gap-5 text-[1.25em] text-(--secondary) font-semibold"> {Booksvg('mt-1 min-w-6 min-h-6')} Create seamlessly with our system by understanding how it works. </p>
          <p> Get knowledge-power for an itch-free developer experience. </p>
          <div>
            <button onClick={handleNew}> {Devsvg()} Learning on docs </button>
            <Link href='/help'> Visit helps {Linksvg('BIG')} </Link>
          </div>
        </section>
        <section className={main.effect}>
          <menu>
            <p className={main.first}> {Booksvg('BIG')} </p>
            <p className={main.base}> {BigBookSvg()} </p>
            <p className={main.last}> {AppSvg()} </p>
          </menu>
          <p className="mt-2.5"> Developer-oriented documentations </p>
          <p className="text-[0.9em]"> {checkmarkSvg(`mr-1 ${main.checkmark}`)} Multi-use case examples. </p>
        </section>
      </section>

      <SearchBar value={ doc } placeholder="Search for docs" handleSearch={handleDocsSearch} />

      <section className={main.filters} style={{ justifyContent: 'flex-start' }}>
        <menu> <span>{AppSvg()}</span><span onClick={()=> setDocs('glass')}> View-en Glass </span> </menu>
        <menu> <span>{Rocketsvg('BIG')}</span><span onClick={()=> setDocs('integrations')}> Integrations </span> </menu>
        <menu> <span>{GlobeSvg()}</span><span onClick={()=> setDocs('api')}> API </span> </menu>
        <menu> <span>{ArrowSvg()}</span><span onClick={()=> setDocs('co-editting')}> Co-editting </span> </menu>
        <menu> <span>{BigBookSvg()}</span><span onClick={()=> setDocs('general')}> General </span> </menu>
      </section>

      <div className='px-2.5 pb-10 pt-15 max-w-5xl flex flex-1 w-10/12 gap-25 flex-col justify-center items-center font-semibold'>
        <h2 className="flex flex-wrap gap-y-4 gap-x-10 text-[2.25em] text-center items-center">
          { !seen && loading &&  doc.trim() ? loaderCircleSvg('BIG min-w-10 min-h-10') : Searchsvg('BIG min-w-10 min-h-10')}
          { !doc.trim() ? "Start by searching." : !seen ? loading ? "Fetching documentations." : "Could not find documentation." : `${FirstCase(doc)}.` }
        </h2>
        <div className={' w-full flex gap-y-8 gap-x-2.5 justify-around max-w-200 flex-wrap'}>
          <p className='w-full flex gap-x-4 gap-y-6 flex-wrap items-center justify-evenly text-center font-medium'>
            { !doc.trim() ? "Explore several documentations." :
              !seen ? loading ? "Attempting to get docs from server." :
              error || `${FirstCase(doc)} is not found in the View-en doc titles or categories` :
              context.map(( d: docs , i: number ) => (
                <Link href={`/doc/${d.slug}`} key={i} className="flex flex-1 gap-3 min-w-29 items-center justify-center font-semibold whitespace-nowrap" style={{ color:  'var(--purple)' }}> {renderDocs(d.title, 'min-w-[24px!important] min-h-[24px!important]')} {FirstCase(d.title)} </Link>
              ))
            }
          </p>
          { !context.length && <p className='pb-10 w-full flex gap-x-4 gap-y-6 flex-wrap items-center justify-evenly text-center font-medium'>
            { fallback.map(( d: string , i: number ) => (
                <Link href={`/docs/${d.split(' ')[0]}`} key={i} className="flex flex-1 gap-3 min-w-29 items-center justify-center font-semibold whitespace-nowrap" style={{ color:  'var(--purple)' }}> {renderDocs(d, 'min-w-[24px!important] min-h-[24px!important]')} {FirstCase(d)} </Link>
              ))
            }
          </p>}
          <Link href='/support' onClick={()=> setSupportType('REPORT')} className={baseLinkStyles}>{Bugsvg()}<span>Report issue</span></Link>
          <Link href='/docs/terminologies' className={baseLinkStyles}>{Searchsvg()}<span>Terminiologies</span></Link>
          <button disabled={loading} className={baseLinkStyles} onClick={()=> setRetry( v => !v )}> { loading ? loaderCircleSvg('BIG') : Refreshsvg()} <span>Reload{loading ? 'ing ...' : '' }</span> </button>
        </div>
      </div>
    </>
  );
}

export default Docs
