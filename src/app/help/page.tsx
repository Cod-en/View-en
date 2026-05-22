"use client"
import Link from "next/link"
import { useState } from "react"
import main from "./../main.module.css"
import { useRouter } from "next/navigation"
import { FirstCase } from "@/utils/functions"
import { Help as helps } from "../../../types"
import { useHelp } from "@/context/HelpContext"
import { ViewenLogo } from "@/components/Header"
import { SearchBar } from "@/components/InputPack"
import { useVariables } from "@/context/VariableContext"
import { ChartSvg, checkmarkSvg, Helpsvg, Linksvg, LogInSvg, ResourcesSvg, Searchsvg, ShieldSvg, Packssvg, GlobeSvg, loaderCircleSvg, Refreshsvg , renderHelp, Bugsvg } from "@/components/svgPack"

const Help = () => {
  const router = useRouter()
  const [ help , setHelp ] = useState('')
  const { setSupportType } = useVariables()
  const [ seen , setSeen ] = useState(false)
  const [ context , setContext ] = useState< helps[] >([])
  const { helps , error , loading , fallback , setRetry } = useHelp()

  const baseLinkStyles = "flex gap-2.5 items-center"

  const handleNew = () => router.push( '/help/start-up' )

  const handleHelpSearch = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.value.replaceAll('  ', ' '); setHelp( value )
    if ( !value ) {
      setSeen(false)
      setContext([])
      return
    }
    let checked: helps[] = []
    const direct  = helps.filter( h => h.title.toLocaleLowerCase().includes(help.toLocaleLowerCase()))
    const indirect  = helps.filter( h => {
      const inIt = !direct.includes(h)
      inIt && !checked.includes( h ) && h.category.includes(help.toLocaleLowerCase())
      inIt && checked.push( h ) // removes duplicates
    })

    setContext([ ...direct , ...indirect ])
    setSeen( direct.length > 0 && indirect.length > 0 )
  }

  return (
    <>
      <section className={main.hero}>
        <section>
          <h2 className="text-[2em] font-bold logo-holder"> View-en<strong> Helps </strong> </h2>
          <p className="flex gap-5 text-[1.25em] text-(--secondary) font-semibold"> {ResourcesSvg('mt-1 min-w-6 min-h-6')} Build your knowledge. Get the most from View-en. </p>
          <p> Browse view-en helps on related topics of interest and get support. </p>
          <div>
            <button onClick={handleNew}> {LogInSvg()} Start-up guide </button>
            <Link href='/docs'> Visit docs {Linksvg('BIG')} </Link>
          </div>
        </section>
        <section className={main.effect}>
          <menu>
            <p className={main.first}> {ChartSvg()} </p>
            <p className={main.base}> {Searchsvg()} </p>
            <p className={main.last}> {Helpsvg()} </p>
          </menu>
          <p className="mt-2.5"> Wide help-scope of over 100 topics </p>
          <p className="text-[0.9em]"> {checkmarkSvg(`mr-1 ${main.checkmark}`)} Clear and concise explanations. </p>
        </section>
      </section>

      <SearchBar value={ help } placeholder="Search for help" handleSearch={handleHelpSearch} />

      <section className={main.filters} style={{ justifyContent: 'flex-start' }}>
        <menu> <span>{ShieldSvg()}</span><span onClick={()=> setHelp('authentication')}> Auth & Sign-in </span> </menu>
        <menu> <span>{Packssvg()}</span><span onClick={()=> setHelp('leaf')}> Leafs and Plans </span> </menu>
        <menu> <span><ViewenLogo className="stale min-w-[24px!important] min-h-[24px!important] stroke-[currentColor!important]"/></span><span onClick={()=> setHelp('view-en')}> View-en </span> </menu>
        <menu> <span>{GlobeSvg()}</span><span onClick={()=> setHelp('interactions')}> Community </span> </menu>
        <menu> <span>{Helpsvg()}</span><span onClick={()=> setHelp('general')}> General </span> </menu>
      </section>

      <div className='px-2.5 pb-10 pt-15 max-w-5xl flex flex-1 w-10/12 gap-25 flex-col justify-center items-center font-semibold'>
        <h2 className="flex flex-wrap gap-y-4 gap-x-10 text-[2.25em] text-center items-center">
          { !seen && loading &&  help.trim() ? loaderCircleSvg('BIG min-w-10 min-h-10') : Searchsvg('BIG min-w-10 min-h-10')}
          { !help.trim() ? "Start by searching." : !seen ? loading ? "Fetching help pages." : "Could not find help page." : `${FirstCase(help)}.` }
        </h2>
        <div className={' w-full flex gap-y-8 gap-x-2.5 justify-around max-w-200 flex-wrap'}>
          <p className='w-full flex gap-x-4 gap-y-6 flex-wrap items-center justify-evenly text-center font-medium'>
            { !help.trim() ? "Explore several topics." :
              !seen ? loading ? "Attempting to get help pages from server." :
              error || `${FirstCase(help)} is not found in the View-en help titles or categories` :
              context.map(( h: helps , i: number ) => (
                <Link href={`/help/${h.slug}`} key={i} className="flex flex-1 gap-3 min-w-29 items-center justify-center font-semibold whitespace-nowrap" style={{ color:  'var(--purple)' }}> {renderHelp(h.title)} {FirstCase(h.title)} </Link>
              ))
            }
          </p>
          { !context.length && <p className='pb-10 w-full flex gap-x-4 gap-y-6 flex-wrap items-center justify-evenly text-center font-medium'>
            { fallback.map(( h: string , i: number ) => (
                <Link href={`/help/${h.split(' ')[0]}`} key={i} className="flex flex-1 gap-3 min-w-29 items-center justify-center font-semibold whitespace-nowrap" style={{ color:  'var(--purple)' }}> {renderHelp(h)} {FirstCase(h)} </Link>
              ))
            }
          </p>}
          <Link href='/support' onClick={()=> setSupportType('REPORT')} className={baseLinkStyles}>{Bugsvg()}<span>Report issue</span></Link>
          <Link href='/help/faq' className={baseLinkStyles}>{Helpsvg()}<span>FAQ</span></Link>
          <button disabled={loading} className={baseLinkStyles} onClick={()=> setRetry( v => !v )}> { loading ? loaderCircleSvg('BIG') : Refreshsvg()} <span>Reload{loading ? 'ing ...' : '' }</span> </button>
        </div>
      </div>
    </>
  );
}

export default Help
