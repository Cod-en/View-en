"use client"
import Link from "next/link"
import main from "@/app/main.module.css"
import { FAQ as faqs } from "@/../types"
import { useEffect, useState } from "react"
import { useFAQ } from '@/context/FAQContext'
import { LowerCase } from "@/utils/functions"
import style from "@/app/docs-help.module.css"
import { useUser } from "@/context/UserProvider"
import { useVariables } from "@/context/VariableContext"
import { ChatInput, SearchBar } from "@/components/InputPack"
import { loaderCircleSvg, Refreshsvg , Bugsvg, NetworkSvg, Rocketsvg, BulbSvg, LogInSvg, renderHelp, ReshuffleSvg, Linksvg } from "@/components/svgPack"

const FAQ = () => {
  const { user } = useUser()
  const [ search , setSearch ] = useState('')
  const { faqs , error , loading , setRetry } = useFAQ()
  const { setSupportType , helpBarToggled , setHelpBarToggled } = useVariables()

  const baseLinkStyles = "flex gap-2.5 items-center"

  const [ ask , setAsk ] = useState( '' )
  const [ result , setResult ] = useState(faqs)
  const [ categories , setCategories ] = useState< string[] >([])
  const [ response, setResponse ] = useState({ type: "error" , text: "" })


  const handleFAQSearch = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.value.replaceAll('  ', ' '); setSearch( value )
    if ( !value ) setResult( faqs )
    else setResult(()=>{
      let checked: faqs[] = []
      const direct = faqs.filter( faq => LowerCase(faq.question).includes( LowerCase(search)) || LowerCase(search).includes( LowerCase(faq.question)))
      faqs.filter( faq => {
        const inIt = faq.category.includes( LowerCase(search))
        inIt && !direct.includes(faq) && !checked.includes( faq ) && checked.push(faq)
      })
      return [ ...direct , ...checked ]
    })
  }

  const handleAsk = ( e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    if ( loading ) return
    setResponse({ type: 'static' , text: '' })
    setAsk( e.target.value.replaceAll('  ', ' '))
  }

  useEffect(()=>{
    if ( !loading && error && !faqs.length ) setRetry( v => !v )
  }, [])

  useEffect(()=>{
    let checked: string[] = []

    faqs.map( h => h.category.map( cat => {
      const inIt = checked.includes( cat )
      !inIt && checked.push( cat ) // removes dupilcate
    }))

    setResult( faqs )
    setCategories( checked )
  }, [ faqs ])

  return (
    <>
      <section className={main.hero} style={{ paddingBlock: "20px 0" }}>
        <section>
          <h2 className="text-[2em] font-bold logo-holder"> {renderHelp('faq')} <strong>FAQ</strong></h2>
          <div>
            <button onClick={()=> setHelpBarToggled( v => !v )}> {ReshuffleSvg()} Toggle help bar </button>
            <Link href='/help'> Visit help {Linksvg('BIG')} </Link>
          </div>
        </section>
      </section>

      <section className={style.page}>
        { !result.length ? <div className='px-2.5 pb-10 pt-15 max-w-5xl flex flex-2 w-10/12 gap-25 flex-col min-h-100 justify-center items-center font-semibold'>
            <h2 className="flex flex-wrap gap-y-4 gap-x-10 text-[2.25em] text-center items-center">
              { loading ? loaderCircleSvg('BIG min-w-10 min-h-10') : NetworkSvg('BIG min-w-10 min-h-10')}
              { loading ? "Fetching FAQs." : faqs.length ? "Question not found." : "Could not get FAQs." }
            </h2>
            <div className={' w-full flex gap-y-8 gap-x-2.5 justify-around max-w-200 flex-wrap'}>
              <p className='w-full flex gap-x-4 gap-y-6 flex-wrap items-center justify-evenly text-center font-medium'>
                { loading ? "Attempting to get FAQs from server." :
                  faqs.length ? `No FAQ found containing ${search} as question or category` :
                  error || 'Error occurred while loading FAQs. Please try again later.'}
              </p>
              <Link href='/support' onClick={()=> setSupportType('REPORT')} className={baseLinkStyles}>{Bugsvg()}<span>Report issue</span></Link>
              { !faqs.length && <button disabled={loading} className={baseLinkStyles} onClick={()=> setRetry( v => !v )}> { loading ? loaderCircleSvg('BIG') : Refreshsvg()} <span>Reload{loading ? 'ing ...' : '' }</span> </button>}
            </div>
          </div> : (
          <section className={style.main}>

          </section>
        )}

        <section className={`overflow ${style.nav} ${ helpBarToggled ? style.inView : '' }`}>
          
          <SearchBar value={ search } placeholder="Search FAQs" handleSearch={handleFAQSearch} />
              
          { categories.length ? <h2 className="pb-2.5 pl-2.5 font-semibold"> Categories </h2> : <></> }

          { categories.length ?
            categories.map(( category: string , i: number ) => (
              <p key={i} onClick={()=> setSearch( category )} className="pl-2.5 opacity-75 hover:text-[var(--purple)!important]" style={{ fontWeight: 500 }}> {category} </p>
            )) : <></> }

          { user ? <Link href='/support/live' className="py-5 pl-2.5 flex gap-2.5 items-center font-semibold text-center text-(--primary)"> {Rocketsvg()} Live Support. </Link> : <></> }

          { user ? (
            <section className={main.ask} style={{ marginBlock: 'auto 10px' }}>
              <div className="flex gap-1 flex-1 flex-col">
                <ChatInput value={ask} onChange={handleAsk} maxHeight='75px' placeholder='Ask a question' classes="overflow" style={{ maxHeight: '200px' }}/>
                <p className={main[response.type]}> {response.text} </p>
              </div>
              <button onClick={()=>{}}> { loading ? loaderCircleSvg() : BulbSvg() } </button>
            </section>
          ) : (
            <Link href='/signin' className="py-5 pl-2.5 flex gap-2.5 items-center font-semibold text-center" style={{ color: 'var(--primary)'}}> {LogInSvg()} Login to ask question. </Link>
          )}
        </section>
      </section>
    </>
  )
}

export default FAQ
