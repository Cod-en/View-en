"use client"
import './../app/nav.css'
import Link from 'next/link'
import { ViewenLogo } from './Header'
import { FilterSet } from './PageParts'
import main from '@/app/main.module.css'
import auth from '@/app/(auth)/auth.module.css'
import { useDocs } from '@/context/DocsContext'
import { useHelp } from '@/context/HelpContext'
import { useUser } from "@/context/UserProvider"
import { ChatInput, SearchBar } from './InputPack'
import React, { useEffect, useState } from "react"
import { useVariables } from '@/context/VariableContext'
import { FirstCase, LowerCase } from '@/utils/functions'
import { classAdd, classRemove, classToggle } from './functions'
import { Activity, Docs, Notification, Project } from '../../types'
import { isSameDay, isSameMonth, isSameWeek, isSameYear } from 'date-fns'
import { BackArrowSvg, cancelSvg, Leftsvg, Linksvg, renderDocs, renderSupportSvg, renderHelp, renderPage, Searchsvg, SideBarSvg, TagSvg, ArrowSvg, Rocketsvg, dblChecksvg, BadgeSvg, Padlocksvg, callSvg, LogInSvg, SettingSvg, checkmarkSvg, FlagSvg, Infosvg, BulbSvg, MapSvg, renderSubscription, renderAccess, renderVisible, renderType } from './svgPack'

type navLinkType = {
  text: string
  link?: string
  base?: string
  index: number
  join?: boolean
  button?: boolean
  end?: navLinkType
  children?: navLinkType[]
}

const Navbar = () => {
  const { user } = useUser()
  const { docs , fallback: docsFallBack } = useDocs()
  const { helps , fallback: helpsFallBack } = useHelp()
  const { support , supportType , smartShowing , setSmartShowing , setSupport , setSupportType } = useVariables()
  const baseArray = ['Smart search', 'Leafs', 'Activity', 'Payments', 'Notifications', 'Helps', 'Docs', 'Support', 'Settings' ]

  const changeSmartShowing = ( a: string ) => {
    classAdd('nav', 'inView')
    setTimeout(()=>setSmartShowing( a ), 10 )
  }

  const searchDocs = ( search: string , docs: Docs[] ) => {
    let checked: Docs[] = []
    const direct  = docs.filter( d => LowerCase(d.title).includes(LowerCase(search)))
    const indirect  = docs.filter( d => {
      const inIt = !direct.includes(d)
      inIt && !checked.includes( d ) && (d.category).includes(LowerCase(search))
      inIt && checked.push( d ) // removes duplicates
    })

    return [ ...direct, ...indirect ]
  }

  const renderDateSvg = ( focs?: string ) => <svg></svg>

  const renderStatusSvg = ( focus?:string ) => {
    if ( focus === 'SUCCESS' ) return checkmarkSvg()
    if ( focus === 'FAILED' ) return FlagSvg()
    return Infosvg()
  }

  const renderTypeSvg = ( focus?:string ) => {
    if (!focus) return BadgeSvg()
    if ( focus === 'PROFILE' ) return SettingSvg()
    if ( focus === 'LOGIN' ) return LogInSvg()
    return <svg></svg>
  }

  const renderReadSvg = ( focus?:string ) => {
    if ( focus === 'Unread' ) return <svg className='m-0.5 max-w-4 max-h-4 bg-[currentColor] rounded-full'></svg>
    return dblChecksvg()
  }

  const renderClassSvg = ( focus?:string ) => {
    if (!focus) return Searchsvg()
    if ( focus === 'RECOVERY' ) return Padlocksvg()
    if ( focus === 'REQUEST' ) return callSvg()
    if ( focus === 'SIGNUP' ) return LogInSvg()
    return <svg></svg>
  }

  const filter = ( activities: (Activity | Notification)[] | undefined , type: string , classes: string , search: string , date: string , rev: boolean , searched: boolean , read: string , status: string , state: string ) => {
    const now = Date.now()
    const filtered = { activities }
    // if ( read && state === 'notifications' ) filtered.activities = filtered.activities?.filter( n => read === 'Read' ? n.read : !n.read )

    // if ( status && state === 'activity' ) filtered.activities = filtered.activities?.filter( n => n.status.includes(status))

    if ( type ) filtered.activities = filtered.activities?.filter( n => n.type.includes(type))

    if ( classes ) filtered.activities = filtered.activities?.filter( n => n.class.includes(classes))
      
    if ( search ) filtered.activities = filtered.activities?.filter( n => n.content.includes(search))
      
    if ( date ) {
      if ( date === 'Today' ) filtered.activities = filtered.activities?.filter( n => n?.createdAt && isSameDay( now , n?.createdAt ))
      if ( date === 'This week' ) filtered.activities = filtered.activities?.filter( n => n?.createdAt && isSameWeek( now , n?.createdAt ))
      if ( date === 'This month' ) filtered.activities = filtered.activities?.filter( n => n?.createdAt && isSameMonth( now , n?.createdAt ))
      if ( date === 'This year' ) filtered.activities = filtered.activities?.filter( n => n?.createdAt && isSameYear( now , n?.createdAt ))
    }
      
    if ( rev && searched ) filtered.activities = activities?.filter( n => !filtered.activities?.includes(n))

    return filtered.activities
  }

  const navLinks: navLinkType[] = [
    { link: '/help' , text: 'help' , index: 6 },
    { link: '/sights' , text: 'sights' , index: 3 },
    { link: '/community' , text: 'community' , index: 4 },
    { link: '/docs' , text: 'documentations' , index: 5 },
    { button: true , text: 'Open smart nav' , base: smartShowing , index: 0 },
    { join: true , index: 7 ,  link: '/support' , text: 'support' , children: [
      { link: '/support/live' , text: 'Live support' , index: 0 }
    ]},
    { link: '/leafs' , text: 'Leafs' , join: true , index: 1 , children: [
      { text: 'No leaves found.' , index: 0 }
    ], end: { link: '/leafs/new' , text: 'Make a new leaf' , index: 0 }},
    { link: '/activity' , text: 'Activity' , index: 2 , children: [
      { button: true , index: 1 , text: 'Activity' , base: 'activity' },
      { button: true , index: 3 , text: 'Payments' , base: 'payments' },
      { button: true , index: 2 , text: 'Notifications' , base: 'notifications' },
    ], end: { link: '/help/activity' , text: 'Visit activity helps' , index: 0 }},
  ]

  const NavLinkButton = ({ link , svg } : { link: navLinkType , svg?: React.ReactNode }) => {
    if ( link.button && !link.end && !link.children?.length ) return (
      <button className='alt' onClick={()=> changeSmartShowing( link.base || '' )}> { svg || renderPage(link.text) } <span className='span'>{ link.text }</span></button>
    )
    else return <></>
  }

  const NavLinkDefault = ({ link , svg } : { link: navLinkType , svg?: React.ReactNode }) => {
    if ( link.link && !link.end && !link.children?.length ) return (
      <Link className='alt' href={ link.link || '' }> { svg || renderPage(link.text) } <span className='span'>{ link.text }</span></Link>
    )
    else return <></>
  }

  const NavLinkComplex = ({ link } : { link: navLinkType }) => {
    if ( link.end || link.children?.length ) return (
      <>
        <button className='alt' onClick={()=> classToggle(`#${link.text.split(' ')[0]}` , 'active' ) }> { renderPage(link.text) } <span className='span'>{ link.text }</span></button>
        <section>
          { !link.join && (
            <div>
              <Link href={link.link || '' }> Visit {LowerCase(link.text)} {Linksvg('BIG')} </Link>
            </div>
          )}
          <div>
          { link.join && (
            <Link href={link.link || '' }> Visit {LowerCase(link.text)} {Linksvg('BIG')} </Link>
          )}
          { link.children?.map( linkChild => (
            <>
              <NavLinkButton link={linkChild} />
              <NavLinkDefault link={linkChild} />
              { !linkChild.link && !linkChild.button && <p className='py-4 pl-7 font-bold'> {linkChild.text} </p>}
            </>
          ))}
          { link.end && link.join && (
            <>
              <NavLinkButton link={link.end} />
              <NavLinkDefault link={link.end} />
            </>
          )}
          </div>
          { link.end && !link.join && (
            <div>
              <NavLinkButton link={link.end} />
              <NavLinkDefault link={link.end} />
            </div>
          )}
        </section>
      </>
    )
    else return <></>
  }

  const SupportRenderer = () => {
    const [ sup , setSup ] = useState(support)
    const [ type , setType ] = useState(supportType)

    useEffect(()=>{
      return () => {
        setSupport( sup )
        setSupportType( type )
      }
    }, [ ])

    if ( smartShowing === 'support' ) return (
      <>
        <ChatInput
          value={sup}
          maxHeight='50%'
          placeholder={`Start ${LowerCase(type)}`}
          classes={`my-2.5 overflow ${auth.input}`}
          onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>)=> setSup(e.target.value.replaceAll('  ', ' '))}
          style={{ padding: '8px 20px' , fontSize: '16px' , fontWeight: 600 , minHeight: '40%' , borderRadius: '25px' , borderBottomLeftRadius: '10px' , borderBottomRightRadius: '10px' }} />
          <div className='support'>
            {[ 'REPORT' , 'MESSAGE' , 'ENQUIRY' , 'FEEDBACK' ].map(( typ: string , i: number ) => (
              <span key={i} onClick={()=> setType(typ)} className={ type === typ ? 'inValue' : '' }> {renderSupportSvg(typ)} </span>
            ))}
          </div>

          <div className='flex gap-2.5 flex-wrap'>
            <button className='hover:bg-[#0000003a] hover:text-(--light) rounded-2xl'> {ArrowSvg()} Send </button>
            <Link href='/help/faq'> {Searchsvg('BIG')} Check FAQs </Link>
            <Link href='/help'> {Linksvg('BIG')} Check Helps </Link>
            <Link href='/support/live'> {Rocketsvg('BIG')} Live Support </Link>
          </div>
      </>
    )
  }

  const LeavesRenderer = ({ activities }: { activities?: Project[] }) => {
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

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> ) => {
      setSearch(e.target.value)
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
      else setResults([])
    }, [ date , access , search , visibility , subscriptions , ownerType ])

    if ( smartShowing === 'leafs' ) return (
      <>
        <SearchBar value={search} placeholder={`Search ${smartShowing}`} handleSearch={handleSearch} />
        <section className={main.filters} style={{ transition: '0.5s' , alignItems: 'center' , justifyContent: 'space-between' , overflow: show && count > 5 ? 'visible' : 'hidden' , height: show ? '384px' : '65px' }}>
          <menu onClick={()=> searched && setRev( p => !p )}><span style={{ color: rev ? 'var(--light)' : '' , backgroundColor: rev ? 'var(--primary)' : '' }}>Reverse filters</span></menu>
          <button onClick={()=>{ setCount( 0 ); setShow( p => !p ) }} className='rounded-full' style={{ width: 'fit-content' , border: 'solid 2px var(--taint)'}}>{Leftsvg(`p-1 transition-50 rotate-${ show ? 270 : 90 }`)}</button>

          <FilterSet query={ownerType} fallback="Owner Type" setQuery={setOwnerType} renderedSvg={renderType} buttons={['ORG', 'REGULAR', 'VIEW-EN']} />

          <FilterSet query={visibility} fallback="Visibility" setQuery={setVisibility} renderedSvg={renderVisible} buttons={['Hidden', 'Active', 'Visible']} />

          <FilterSet query={access} fallback="Access" setQuery={setAccess} renderedSvg={renderAccess} buttons={['Key required', 'Open access', 'Allow-mirroring', 'No-mirroring']} />

          <FilterSet query={subscriptions} fallback="Subscriptions" setQuery={setSubscriptions} renderedSvg={renderSubscription} buttons={['BASIC', 'STANDARD', 'DEVELOPMENT', 'PRO', 'MAX']} />

          <FilterSet query={date} setQuery={setDate} fallback='Filter date' renderedSvg={renderDateSvg} buttons={[ 'This week' , 'This month' ,'This Quarter' ,  'This year' ]}/>
        </section>
        { !searched ? activities?.length ? 
          activities?.map(( n: Project , i: number ) => (
            <p key={i}> </p>
          ))
        : <div className='pt-7 gap-5 flex flex-col font-bold items-center'> No leaves yet.
          <Link href='/leafs/new' className='text-center justify-center'> Start growing leafs <ViewenLogo viewBox='0 0 325 325' className='stale min-w-[28px!important] min-h-[28px!important] stroke-[currentColor!important]' /> </Link>
         </div>
        : results?.length ? 
          results.map(( n: Project , i: number ) => (
            <p key={i}> </p>
          )): <div className='pt-7 pl-4 font-bold'> No leaf found. </div>
        }
      </>
    )
  }

  const ActivityRenderer = ({ state , activities }: { state: string , activities?: ( Activity | Notification )[] }) => {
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

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> ) => {
      setSearch(e.target.value)
    }

    useEffect(()=>{
      setTimeout(()=> setCount( 6 ) , 500 )
    }, [ show ])

    useEffect(()=>{
      if (!searched) setResults( activities )
      else setResults( filter( activities , type , classes , search , date , rev , searched , read , status , 'activity' ) )
    }, [ rev ])

    useEffect(()=>{
      const hasSearched = date || type || search || status || classes

      setSearched( hasSearched ? true : false )
      searched && setRev( prev => hasSearched ? prev : false )

      if (!hasSearched) setResults( activities )
      else setResults( filter( activities , type , classes , search , date , rev , searched , read , status , 'activity' ) )
    }, [ date , type , search , status , classes ])

    if ( smartShowing === state ) return (
      <>
        <SearchBar value={search} placeholder={`Search ${smartShowing}`} handleSearch={handleSearch} />
        <section className={main.filters} style={{ transition: '0.5s' , alignItems: 'center' , justifyContent: 'space-between' , maxWidth: '350px' , overflow: show && count > 5 ? 'visible' : 'hidden' , height: show ? '320px' : '65px' }}>
          <menu onClick={()=> searched && setRev( p => !p )}><span style={{ color: rev ? 'var(--light)' : '' , backgroundColor: rev ? 'var(--primary)' : '' }}>Reverse filters</span></menu>
          <button onClick={()=>{ setCount( 0 ); setShow( p => !p ) }} className='rounded-full' style={{ width: 'fit-content' , border: 'solid 2px var(--taint)'}}>{Leftsvg(`p-1 transition-50 rotate-${ show ? 270 : 90 }`)}</button>

          <FilterSet query={classes} setQuery={setClass} fallback='Filter class' renderedSvg={renderClassSvg} buttons={[ "SIGNUP" , "REQUEST" , "RECOVERY" ]}/>

          <FilterSet query={type} setQuery={setType} fallback='Filter types' renderedSvg={renderTypeSvg} buttons={[ 'LOGIN' , 'PROFILE' ]}/>

          { state === 'activity' ? <FilterSet query={status} setQuery={setStatus} fallback='Filter status' renderedSvg={renderStatusSvg} buttons={[ 'SUCCESS' , 'FAILED' , 'PENDING' ]}/>

          : <FilterSet query={read} setQuery={setRead} fallback='Filter seen' renderedSvg={renderReadSvg} buttons={[ 'Read' , 'Unread' ]}/>}

          <FilterSet query={date} setQuery={setDate} fallback='Filter date' renderedSvg={renderDateSvg} buttons={[ 'Today' , 'This week' , 'This month' , 'This year' ]}/>
        </section>
        { !searched ? activities?.length ? 
          activities?.map(( n: Activity | Notification , i: number ) => (
            <p key={i}> </p>
          ))
        : <div className='pt-7 pl-4 font-bold'> No {state}. </div>
        : results?.length ? 
          results.map(( n: Activity | Notification , i: number ) => (
            <p key={i}> </p>
          )): <div className='pt-7 pl-4 font-bold'> No {state} found. </div>
        }
      </>
    )
  }

  const DocsRenderer = ({ docs , fallback , required , render }: { docs: Docs[] , required: string , fallback: string[] , render: ( focus?: string )=> React.ReactNode }) => {
    let categories: string[] = []
    const [ search , setSearch ] = useState('')
    const [ results , setResults ] = useState( docs )
    const [ category , setCategory ] = useState(false)

    docs.filter( doc => {
      categories = [ ...categories , ...doc.category.filter( cat => !categories.includes(cat))]
    })

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> ) => {
      setSearch(e.target.value)
    }

    useEffect(()=> setResults( searchDocs( search , docs )), [ docs , search ])

    if ( smartShowing === required ) return (
      <>
        <SearchBar value={search} placeholder={`Search ${smartShowing}`} handleSearch={handleSearch} />
        <span className='category-tag' onClick={()=> setCategory( p => !p )}>{TagSvg()} { !category ? 'Hide' : 'Show' } Categories </span>
        { !search ? !category ? docs.length ? 
          docs.map(( doc: Docs , i: number ) => (
            <Link key={i} href={doc.slug}> {render(doc.slug)} {doc.title} </Link>
          ))
        : fallback.map(( fall: string , i: number ) => (
            <Link key={i} href={`/${smartShowing}/${fall}`}> {render(fall)} {FirstCase(fall)} </Link>
          ))
        : categories.length ? categories.map(( cat: string , i: number ) => (
          <p key={i} onClick={()=> setSearch(cat)}> {cat} </p>
        )) : <div className='pt-7 pl-4 font-bold'> No categories found. </div>
        : results.length ? 
          results.map(( doc: Docs , i: number ) => (
            <Link key={i} href={doc.slug}> {render(doc.slug)} {doc.title} </Link>
          )): <div className='pt-7 pl-4 font-bold'> {FirstCase(smartShowing)} not found. </div>
        }
      </>
    )
  }

  const SmartSearch  = () => {
    const [ seen , setSeen ]= useState(false)
    const [ search , setSearch ] = useState('')
    const [ results , setResults ] = useState( docs )

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> ) => {
      const value = e.target.value
      setSearch(value)
      if (!value) setSeen(false)
    }
    if ( smartShowing === 'smart search' ) return (
      <>
        <SearchBar value={search} placeholder='Start smart search' handleSearch={handleSearch} />
        { !search ? (
          <>
            <div className='pt-7 px-2.5 gap-1 flex flex-col font-bold text-center items-center'> 
              <p className='flex gap-2.5'>{ArrowSvg()} {BulbSvg()} {MapSvg()}</p>
              <p>No need for endless page swaps.</p>
            </div>
            <div className='pt-7 font-bold text-center'> Search across your leaves, notifications or activities. </div>
            <div className='pt-7 font-bold text-center'> Browse view-en leaves, community, documnetations, helps and FAQs. </div>
            <div className='pt-7 font-bold text-center'> ...all in one place. </div>
          </>
          ) : seen ? (
            <></>
          ) : (
          <div className='pt-7 gap-5 flex flex-col font-bold items-center'> No results found.
          <Link href='/support/live' className='text-center justify-center'> Get live support {Rocketsvg('BIG')} </Link>
         </div>
          )}
      </>
    )
  }

  if ( !user ) return <></>
  return (
    <nav>
      <section className='navs-holder'>
        <section id='main-nav' className='nav'>
          { navLinks.sort(( a: navLinkType , b: navLinkType ) => a.index - b.index ).map( link => (
            <menu key={link.index} id={link.text.split(' ')[0]}>
              <NavLinkButton link={link} />
              <NavLinkDefault link={link} />
              <NavLinkComplex link={link} />
            </menu>
          ))}
        </section>
        <section id='smart-nav' className='nav overflow'>
          { smartShowing && <p className='flex gap-2.5'>
              <span className='back' onClick={()=> changeSmartShowing('')}>{BackArrowSvg()} Go Back </span>
              <span className='back' onClick={()=> classRemove('nav', 'inView')}>{cancelSvg('p-1')}</span>
            </p>}
            <h2 style={{ fontSize: smartShowing ? '' : '1.5em' , paddingLeft: '5px' }}>{ smartShowing && renderPage(smartShowing)} {FirstCase(smartShowing) || 'Smart nav' }
              { !smartShowing && <span className='back mr-1 ml-auto' style={{ paddingInline: '5px' }} onClick={()=> classRemove('nav', 'inView')}>{cancelSvg('p-1 w-[19px!important] h-[19px!important]')}</span>}
            </h2>
            <SmartSearch />
            <LeavesRenderer />
            <SupportRenderer />
            <ActivityRenderer state='activity' />
            <ActivityRenderer state='notifications' />
            < DocsRenderer docs={docs} required='docs' render={renderDocs} fallback={docsFallBack} />
            < DocsRenderer docs={helps} required='helps' render={renderHelp} fallback={helpsFallBack} />
            
            {!smartShowing && (
              <>
                { baseArray.map(( face: string , i:number ) => (
                  <button key={i} onClick={()=> changeSmartShowing(LowerCase(face))}> { renderPage(face) } { face } { Leftsvg('big ml-auto') } </button>
                ))}
              </>
            )}
        </section>
      </section>
    </nav>
  )
}

export default Navbar