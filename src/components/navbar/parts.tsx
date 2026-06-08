"use client"
import Link from "next/link"
import Image from "next/image"
import { ViewenLogo } from "../Header"
import main from "@/app/main.module.css"
import { classToggle } from "../functions"
import { ChatInput, SearchBar } from "../InputPack"
import { useVariables } from "@/context/VariableContext"
import { FirstCase, LowerCase } from "@/utils/functions"
import { SetStateAction, useEffect, useState } from "react"
import { changeSmartShowing, generalSearch } from "./functions"
import { activities, leaf, navLinkType, notifications, updates } from "./navbar"
import { renderClassSvg, renderDateSvg, renderReadSvg, renderStatusSvg, renderTypeSvg } from './svg'
import { Leftsvg, Linksvg, renderPage, renderSubscription, renderAccess, renderVisible, renderType, FilterSvg, renderSupportSvg, ArrowSvg, Searchsvg, Sparksvg, checkmarkSvg, DeleteSvg } from './../svgPack'

type setString = React.Dispatch<SetStateAction<string>>
type Activity = notifications | activities

type ButtonProps = {
  show?: boolean
  link: navLinkType
  svg?: React.ReactNode
  setSmartShowing: setString
}

type FilterProps = {
  query: string
  fallback: string
  buttons?: string[]
  setQuery: setString
  renderedSvg: ( focus?: string ) => React.ReactNode
}

export const NavLinkDefault = ({ link , svg } : ButtonProps ) => {
  if ( link.link && !link.end && !link.children?.length ) return (
    <Link className='alt' href={ link.link || '' }> { svg || renderPage(link.text) } <span className='span'>{ link.text }</span></Link>
  )
  else return <></>
}

export const NavLinkButton = ({ link , svg , setSmartShowing } : ButtonProps ) => {

  if ( link.button && !link.end && !link.children?.length ) return (
    <button className='alt' onClick={()=> changeSmartShowing( link.base || '' , setSmartShowing )}> { svg || renderPage(link.text) } <span className='span'>{ link.text }</span></button>
  )
  else return <></>
}

export const NavDuo = ({ link , show = false , setSmartShowing }: ButtonProps ) => {
  return (
    <>
      <NavLinkButton link={link} setSmartShowing={setSmartShowing} />
      <NavLinkDefault link={link} setSmartShowing={setSmartShowing} />
      { !link.link && !link.button && show && <p className='py-4 pl-7 font-bold'> {link.text} </p>}
    </>
  )
}

export const NavLinkComplex = ({ link , setSmartShowing } : ButtonProps ) => {

  if ( link.end || link.children?.length ) return (
    <>
      <button className='alt' onClick={()=> classToggle(`#${link.text.split(' ')[0]}` , 'active' ) }> { renderPage(link.text) } <span className='span'>{ link.text }</span></button>
      <section>
        { !link.join && <div> <Link href={link.link || '' }> Visit {LowerCase(link.text)} {Linksvg('BIG')} </Link></div> }
        <div>
          { link.join && <Link href={link.link || '' }> Visit {LowerCase(link.text)} {Linksvg('BIG')} </Link> }
          { link.children?.map(( linkChild: navLinkType , i: number )=> <NavDuo show key={i} link={linkChild} setSmartShowing={setSmartShowing} /> )}
          { link.end && link.join && <NavDuo link={link.end} setSmartShowing={setSmartShowing} /> }
        </div>
        { link.end && !link.join && <div><NavDuo link={link.end} setSmartShowing={setSmartShowing} /></div> }
      </section>
    </>
  )
  else return <></>
}

export function FilterSet ({
  query,
  buttons,
  fallback,
  setQuery,
  renderedSvg }: FilterProps ) {
  const id = fallback.split(' ').join('')
  return (
    <menu id={id}>
      <span onClick={()=> classToggle(`#${id}`, main.active )}> {renderedSvg(query)} </span>
      { buttons?.length ? (
      <div>
        <p className="py-1 px-2.5 mb-1 text-[1.1em] font-bold"> {renderedSvg('')}{fallback}</p>
        { buttons.map( btn => (
          <p key={btn} onClick={()=> setQuery( query === btn ? '' : btn )}>
            {renderedSvg(btn)} {FirstCase(btn)}
          </p>
        ))}
      </div>
    ) : <></> }
    </menu>
  )
}

export const Activitycard = ({ id , type , activity }: { id: string , type: string , activity: Activity }) => {
  const { content , subject } = activity
  const isString = typeof content === 'string'
  const isNotification = ( obj: Activity ): obj is notifications =>  type === 'notifications'

  return (
    <section id={id} className={main.activity}>
      <h2 onClick={()=> classToggle(`#${id}`, main.active )}>{subject}</h2>
      <p>
        { isString ? <span>{content}</span>
        : content.map(( ctx: string , i: number )=> <span key={i}>{ctx}</span>)}
      </p>
      { isNotification(activity) ? (
        <div>
          { activity.link && <Link href={activity.link}>{Linksvg('BIG')}</Link>}
          <button>{checkmarkSvg()}</button>
          <button>{DeleteSvg()}</button>
        </div>
      ): <></>}
    </section>
  )
}

export const ProjectCard = ({ id , project }: { id: string , project: leaf }) => {
  const { icon , name } = project
  const slug = LowerCase(name.replaceAll(' ', '-'))
  return (
    <section id={id} className={main.project}>
      <h2 onClick={()=>classToggle(`#${id}`, main.active)}> <Image width={25} height={25} src={icon ?? '/logo.png'} alt={`.${name} logo`} /> <p>{name}</p> </h2>
      <div>
        <Link href={`/leafs/${slug}`}>Overview {Leftsvg('BIG')} </Link>
        <Link href={`/leafs/${slug}/code`}>Code {Leftsvg('BIG')} </Link>
        <Link href={`/leafs/${slug}/reports`}>Insights {Leftsvg('BIG')} </Link>
        <Link href={`/leafs/${slug}/settings`}>Settings {Leftsvg('BIG')} </Link>
        <Link href={`/leafs/${slug}/timeline`}>Timelines {Leftsvg('BIG')} </Link>
        <Link href={`/glass`}>Open Glass {ArrowSvg()} </Link>
      </div>
    </section>
  )
}

export const SupportRenderer = ({ smartShowing }: { smartShowing: string }) => {
  const state = smartShowing.split('s')[0]

  const [ chat , setChat ] = useState('')
  const [ response , setResponse ] = useState({ type: 'static' , text: '' , loading: false })
  const { support , supportType , setSupport , setSupportType , setSmartShowing } = useVariables()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> )=> {
    const value = e.target.value.replaceAll('  ', ' ')
    state ? setChat( value ) : setSupport( value )
  }

  if ( smartShowing.includes('support')) return (
    <div className='support'>
      <div className={`toggle mb-auto ${state}`}>
        <button onClick={()=> setSmartShowing('support')}> Support </button>
        <button onClick={()=> setSmartShowing('live support')}> Live </button>
      </div>
      { state ? (
        <div className="chats">
          
        </div>
      ) : (
        <div className='flex gap-1.5 flex-wrap'>
          <Link href='/faq'> {Searchsvg('BIG')} Check FAQs </Link>
          <Link href='/help'> {Linksvg('BIG')} Check Helps </Link>
          <Link href='/support/live'> {Sparksvg('BIG')} Live Support </Link>
      </div>
      )}
      <div className="chat">
        <ChatInput
          maxHeight='150px'
          classes='my-2.5 overflow'
          value={ state ? chat : support }
          placeholder={ state ? 'Ask question.' : `Start ${LowerCase(supportType)}`}
          onChange={handleChange} />
        <p>
          <button className="flex items-center justify-center rounded-full">{ArrowSvg()}</button>
        </p>
      </div>

      <div className={main.filter} style={{ gap: '5px' , transition: '0.5s' , height: state ? '40px' : window.innerWidth < 400 ? '107px' : '61px' , paddingBlock: state ? '5px' : '10px' }}>
        { state ?
          <p className="font-semibold text-center text-(--primary)"> AI may make mistakes. Please verify important information.</p>
          : [ 'REPORT' , 'MESSAGE' , 'ENQUIRY' , 'FEEDBACK' ].map( typ => 
          <menu key={typ}>
            <span onClick={()=> setSupportType(typ)} className={ supportType === typ ? 'text-(--light) bg-[var(--foreground)!important]' : '' }> {renderSupportSvg(typ)} </span>
          </menu>
        )}
      </div>
    </div>
  )
}

export const GeneralRenderer = ({ state , activities  , smartShowing }: { state: 'activity' | 'notifications' , smartShowing?: string , activities?: Activity[] }) => {
  const [ count ,setCount ] = useState(0)
  const [ read , setRead ] = useState('')
  const [ type , setType ] = useState('')
  const [ date , setDate ] = useState('')
  const [ rev , setRev ] = useState(false)
  const [ show , setShow ] = useState(true)
  const [ status , setStatus ] = useState('')
  const [ search , setSearch ] = useState('')
  const [ classes , setClass ] = useState('')
  const [ searched , setSearched ] = useState(false)
  const [ results , setResults ] = useState( activities )

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> ) => setSearch(e.target.value)

  const reset = () => {
    setDate('')
    setType('')
    setRead('')
    setClass('')
    setStatus('')
  }

  useEffect(()=>{ setTimeout(()=> setCount( 6 ) , 500 )}, [ show ])

  useEffect(()=>{
    if (!searched) setResults( activities )
    else setResults( generalSearch( rev , type , date , search , classes ,  searched , activities , state , read , status ))
  }, [ rev ])

  useEffect(()=>{
    const hasSearched = date || type || search || status || classes

    setSearched( hasSearched ? true : false )
    searched && setRev( prev => hasSearched ? prev : false )

    if (!hasSearched) setResults( activities )
    else setResults( generalSearch( rev , type , date , search , classes ,  searched , activities , state , read , status ))
  }, [ date , type , search , status , classes ])

  if ( smartShowing === state ) return (
    <>
      <SearchBar value={search} placeholder={`Search ${state}`} handleSearch={handleSearch} />
      
      <section className={main.filter} style={{ overflow: show && count > 5 ? 'visible' : 'hidden' ,  height: show ? '170px' : '65px' }}>
        <section className="flex gap-5 flex-wrap max-w-32 justify-between">
          <menu onClick={()=> searched && setRev( p => !p )}><span style={{
            width: '128px',
            color: rev ? 'var(--light)' : '',
            backgroundColor: rev ? 'var(--primary)' : '' }}>Reverse filters</span></menu>

          <FilterSet
            query={classes}
            setQuery={setClass}
            fallback='Filter class'
            renderedSvg={renderClassSvg}
            buttons={[ "SIGNUP" , "REQUEST" , "RECOVERY" ]}/>
          <FilterSet
            query={type}
            setQuery={setType}
            fallback='Filter types'
            renderedSvg={renderTypeSvg}
            buttons={[ 'LOGIN' , 'PROFILE' ]}/>
          { state === 'activity' ? <FilterSet
            query={status}
            setQuery={setStatus}
            fallback='Filter status'
            renderedSvg={renderStatusSvg}
            buttons={[ 'SUCCESS' , 'FAILED' , 'PENDING' ]}/>
          : <FilterSet
            query={read}
            setQuery={setRead}
            fallback='Filter seen'
            renderedSvg={renderReadSvg}
            buttons={[ 'Read' , 'Unread' ]}/>}
          <FilterSet
            query={date}
            setQuery={setDate}
            fallback='Filter date'
            renderedSvg={renderDateSvg}
            buttons={[ 'Today' , 'This week' , 'This month' , 'This year' ]}/>
        </section>
        
        <section className='flex gap-5 flex-col'>
          <button onClick={()=>{ setCount( 0 ); setShow( p => !p ) }} className='mt-2 rounded-full' style={{ width: 'fit-content' , border: 'solid 2px var(--taint)'}}>{Leftsvg(`p-1 transition-50 rotate-${ show ? 270 : 90 }`)}</button>
          <menu>
            <span onClick={reset}>{FilterSvg()}</span>
          </menu>
        </section>
      </section>

      { !searched ? activities?.length ? 
        activities?.map(( n: updates , i: number ) => <p key={i} className="py-1 px-2 font-semibold"> {n.subject} </p> )
      : <div className='pt-7 pl-4 font-bold'> No {state}. </div>
      : results?.length ? 
        results.map(( n: Activity , i: number ) => <Activitycard type={state} activity={n} id={`${state.slice(0, 3)}${i}`} /> )
      : <div className='pt-7 pl-4 font-bold'> No {state} found. </div>
      }
    </>
  )
}

export const LeavesRenderer = ({ activities , smartShowing }: { activities?: leaf[] , smartShowing: string }) => {
  const [ count ,setCount ] = useState(0)
  const [ date , setDate ] = useState('')
  const [ rev , setRev ] = useState(false)
  const [ show , setShow ] = useState(true)
  const [ search , setSearch ] = useState('')
  const [ access , setAccess ] = useState('')
  const [ ownerType , setOwnerType ] = useState('')
  const [ searched , setSearched ] = useState(false)
  const [ visibility , setVisibility ] = useState('')
  const [ results , setResults ] = useState( activities )
  const [ subscriptions , setSubscriptions ] = useState('')

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> ) => setSearch(e.target.value)
  
  const reset = ()=> {
    setDate('')
    setAccess('')
    setOwnerType('')
    setVisibility('')
    setSubscriptions('')
  }
  
  const filter = () => {
    const filtered = activities
    return filtered
  }

  useEffect(()=>{
    setTimeout(()=> setCount( 6 ) , 500 )
  }, [ show ])

  useEffect(()=>{
    if (!searched) setResults( activities )
    else setResults([])
  }, [ rev ])

  useEffect(()=>{
    const hasSearched = date || access || search || visibility || subscriptions || ownerType

    setSearched( hasSearched ? true : false )
    searched && setRev( prev => hasSearched ? prev : false )

    if (!hasSearched) setResults( activities )
    else setResults(filter())
  }, [ date , access , search , visibility , subscriptions , ownerType ])

  if ( smartShowing === 'leafs' ) return (
    <>
      <SearchBar value={search} placeholder='Search leaves' handleSearch={handleSearch} />

      <section className={main.filter} style={{ overflow: show && count > 5 ? 'visible' : 'hidden' , height: show ? '255px' : '65px' }}>
        <section className="flex gap-5 flex-wrap max-w-32 justify-between">
          <menu onClick={()=> searched && setRev( p => !p )}><span style={{ color: rev ? 'var(--light)' : '' , backgroundColor: rev ? 'var(--primary)' : '' }}>Reverse filters</span></menu>

          <FilterSet
            query={ownerType}
            fallback="Owner Type"
            setQuery={setOwnerType}
            renderedSvg={renderType}
            buttons={['ORG', 'REGULAR', 'VIEW-EN']} />
          <FilterSet
            query={visibility}
            fallback="Visibility"
            setQuery={setVisibility}
            renderedSvg={renderVisible}
            buttons={['Hidden', 'Active', 'Visible']} />
          <FilterSet
            query={access}
            fallback="Access"
            setQuery={setAccess}
            renderedSvg={renderAccess}
            buttons={['Key required', 'Open access', 'Allow-mirroring', 'No-mirroring']} />
          <FilterSet
            query={subscriptions}
            fallback="Subscriptions"
            setQuery={setSubscriptions}
            renderedSvg={renderSubscription}
            buttons={['BASIC', 'STANDARD', 'DEVELOPMENT', 'PRO', 'MAX']} />
          <FilterSet
            query={date}
            setQuery={setDate}
            fallback='Filter date' renderedSvg={renderDateSvg}
            buttons={[ 'This week' , 'This month' ,'This Quarter' ,  'This year' ]}/>

        </section>
        <section className='flex gap-5 flex-col'>
          <button onClick={()=>{ setCount( 0 ); setShow( p => !p ) }} className='mt-2 rounded-full' style={{ width: 'fit-content' , border: 'solid 2px var(--taint)'}}>{Leftsvg(`p-1 transition-50 rotate-${ show ? 270 : 90 }`)}</button>
          <menu>
            <span onClick={reset}>{FilterSvg()}</span>
          </menu>
        </section>
      </section>
      { !searched ? activities?.length ? 
        activities?.map(( p: leaf , i: number ) => <ProjectCard id={`p${i}`} key={i} project={p} /> )
      : <div className='pt-7 gap-5 flex flex-col font-bold items-center'> No leaves yet.
          <Link href='/leafs/new' className='text-center justify-center'> Start growing leafs <ViewenLogo viewBox='0 0 325 325' className='stale min-w-[28px!important] min-h-[28px!important] stroke-[currentColor!important]' /> </Link>
        </div>
      : results?.length ? 
        results.map(( p: leaf , i: number ) => <ProjectCard id={`p${i}`} key={i} project={p} /> )
        : <div className='pt-7 pl-4 font-bold'> No leaf found. </div>
      }
    </>
  )
}