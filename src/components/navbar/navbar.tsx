"use client"
import Link from 'next/link'
import Image from 'next/image'
import main from "@/app/main.module.css"
import { SearchBar } from './../InputPack'
import { classRemove } from './../functions'
import { QuestionCard } from '@/app/faq/page'
import { useDocs } from '@/context/DocsContext'
import { useHelp } from '@/context/HelpContext'
import { useUser } from '@/context/UserProvider'
import { changeSmartShowing } from './functions'
import React, { useEffect , useState } from 'react'
import { useVariables } from '@/context/VariableContext'
import { FirstCase, LowerCase } from '@/utils/functions'
import { NavDuo, NavLinkComplex, GeneralRenderer, LeavesRenderer , SupportRenderer, Activitycard, ProjectCard } from './parts'
import { BackArrowSvg, cancelSvg, Leftsvg, renderPage, ArrowSvg, Rocketsvg, BulbSvg, MapSvg, FilterSvg } from './../svgPack'

export type docs = {
  slug: string
  title: string
  category: string[]
}

export type leaf = {
  name: string
  icon?: string
}

export type faq = {
  answer?: string
  question: string
  category: string[]
}

export type updates = {
  id?: string
  type: string
  class: string
  subject: string
  content: string | string[]
  createdAt?: undefined | Date
}

export type activities = updates & { status: string }
export type notifications = updates & { read: boolean , link?: string }
type containerProps = 'docs' | 'faqs' | 'helps' | 'leafs' | 'sights' | 'community' | 'activity' | 'notifications'

export type navLinkType = {
  text: string
  link?: string
  base?: string
  idx: number
  join?: boolean
  button?: boolean
  end?: navLinkType
  children?: navLinkType[]
}

type smartContainer = {
  faqs: faq[],
  docs: docs[],
  helps: docs[],
  leafs: leaf[],
  sights: leaf[],
  community: leaf[],
  activity: activities[],
  notifications: notifications[],
}

const Navbar = () => {
  const { user } = useUser()
  const { docs , fallback: docsFallBack } = useDocs()
  const { helps , fallback: helpsFallBack } = useHelp()
  const { smartShowing , setSmartShowing } = useVariables()
  
  const baseArray = ['Smart search', 'Leafs', 'Activity', 'Payments', 'Notifications', 'Support', 'Settings' ]

  const navLinks: navLinkType[] = [
    { link: '/help' , text: 'help' , idx: 6 },
    { link: '/sights' , text: 'sights' , idx: 3 },
    { link: '/community' , text: 'community' , idx: 4 },
    { link: '/docs' , text: 'documentations' , idx: 5 },
    { button: true , text: 'Open smart nav' , base: smartShowing , idx: 0 },
    { join: true , idx: 7 ,  link: '/support' , text: 'support' , children: [
      { link: '/support/live' , text: 'Live support' , idx: 0 }
    ]},
    { link: '/leafs' , text: 'Leafs' , join: true , idx: 1 , children: [
      { text: 'No leaves found.' , idx: 0 }
    ], end: { link: '/leafs/new' , text: 'Make a new leaf' , idx: 0 }},
    { link: '/activity' , text: 'Activity' , idx: 2 , children: [
      { button: true , idx: 1 , text: 'Activity' , base: 'activity' },
      { button: true , idx: 3 , text: 'Payments' , base: 'payments' },
      { button: true , idx: 2 , text: 'Notifications' , base: 'notifications' },
    ], end: { link: '/help/activity' , text: 'Visit activity helps' , idx: 0 }},
  ]

  const SmartSearch  = () => {
    const empty: smartContainer = { docs: [], faqs: [], helps: [], leafs: [], sights: [], community: [], activity: [], notifications: [] }
    const [ search , setSearch ] = useState('')
    const [ results , setResults ] = useState(empty)
    const { docs , faqs , helps , leafs , sights , community , activity , notifications } = results
    const container: containerProps[] = [ 'docs' , 'faqs' , 'helps' , 'leafs' , 'sights' , 'community' , 'activity' , 'notifications' ]

    const [ display , setDisplay ] = useState(container)
    const canShow = ( string: containerProps ) => display.includes(string)
    const willShow = ( string: containerProps ) => canShow(string) && results[string].length > 0
    const seen = container.some( string => willShow(string))

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> ) => setSearch(e.target.value.replaceAll('  ', ' '))
    
    const swapDisplay = ( string: containerProps ) => {
      if ( canShow(string)) setDisplay( prev => prev.filter( str => str !== string ))
      else setDisplay( prev => [ ...prev , string ])
    }

    const CaseWrapper = ({ state }: { state: containerProps }) => {
      const id = `nav ${ state.slice(0 , 3)}`

      const DocLink = ({ doc }: {doc: docs }) => {
        return <Link href={doc.slug}>{doc.title}</Link>
      }

      const Card = ({ obj }: {obj: leaf }) => {
        const { name , icon } = obj
        const slug = LowerCase(obj.name.replaceAll('  ', ' '))
        return (
          <Link href={`/${state}/${slug}`}>
            <h2>
              <Image width={25} height={25} src={ icon ?? '/logo.png'} alt={`.${name} logo`} />
              <p>{name}</p>
            </h2>
          </Link>
        )
      }

      return (
        <section id={id} className={main.case}>
          <h2> <p>{FirstCase(state)}</p> {Leftsvg('rotate-90')} </h2>
          <div>
            { state === 'docs' ? docs.map(( doc: docs , i: number )=> <DocLink key={i} doc={doc} /> )
            : state === 'helps' ? helps.map(( help: docs , i: number )=> <DocLink key={i} doc={help} /> )
            : state === 'faqs' ? faqs.map(( faq: faq , i: number )=> <QuestionCard key={i} set={faq} /> )
            : state === 'sights' ? sights.map(( sight: leaf , i: number )=> <Card key={i} obj={sight} /> )
            : state === 'community' ? community.map(( user: leaf , i: number )=> <Card key={i} obj={user} /> )
            : state === 'leafs' ? leafs.map(( leaf: leaf , i: number )=> <ProjectCard id={`p${i}`} key={i} project={leaf} /> )
            : state === 'activity' ? activity.map(( act: activities , i: number )=> <Activitycard key={i} id={`act${i}`} type={state} activity={act} /> )
            : state === 'notifications' ? notifications.map(( note: notifications , i: number )=> <Activitycard key={i} id={`note${i}`} type={state} activity={note} /> )
            : <></> }
          </div>
        </section>
      )
    }

    useEffect(()=>{

    }, [ search ])

    if ( smartShowing === 'smart search' ) return (
      <>
        <SearchBar value={search} placeholder='Start smart search' handleSearch={handleSearch} />
        <div className={main.filter}>
          { container.map( string => <menu><span key={string} className={ !canShow(string) ? main.picked : '' } onClick={()=> swapDisplay(string)}> {renderPage(string)} </span></menu> )}
          <menu className='ml-auto'><span onClick={()=> setDisplay(container)}>{cancelSvg('big')}</span></menu>
          <menu><span onClick={()=> setDisplay(container.filter( str => !display.includes(str)))}>{FilterSvg()}</span></menu>
        </div>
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
          ) : seen ? container.map( string => { willShow(string) ? <CaseWrapper key={string} state={string} /> : <></> }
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
          { navLinks.sort(( a: navLinkType , b: navLinkType ) => a.idx - b.idx ).map( link => (
            <menu key={link.idx} id={link.text.split(' ')[0]}>
              <NavDuo link={link} setSmartShowing={setSmartShowing} />
              <NavLinkComplex link={link} setSmartShowing={setSmartShowing} />
            </menu>
          ))}
        </section>

        <section id='smart-nav' className='nav overflow'>
          { smartShowing && (
            <p className='flex gap-2.5'>
              <span className='back' onClick={()=> changeSmartShowing('', setSmartShowing)}>{BackArrowSvg()} Go Back </span>
              <span className='back' onClick={()=> classRemove('nav', 'inView')}>{cancelSvg('p-1')}</span>
            </p>
          )}
          <h2 style={{ fontSize: smartShowing ? '' : '1.5em' , paddingLeft: '5px' }}>
            { smartShowing && renderPage(smartShowing)} {FirstCase(smartShowing) || 'Smart nav' }
            { !smartShowing && <span className='back mr-1 ml-auto' style={{ paddingInline: '5px' }} onClick={()=> classRemove('nav', 'inView')}>{cancelSvg('p-1 w-[19px!important] h-[19px!important]')}</span>}
          </h2>
          <SmartSearch />
          <LeavesRenderer smartShowing={smartShowing} />
          <SupportRenderer smartShowing={smartShowing} />
          <GeneralRenderer state='activity' smartShowing={smartShowing} />
          <GeneralRenderer state='notifications' smartShowing={smartShowing} />
            
          {!smartShowing && (
            <>
              { baseArray.map(( face: string , i:number ) => (
                <button key={i} onClick={()=> changeSmartShowing(LowerCase(face), setSmartShowing)}>
                  { renderPage(face) }
                  { face }
                  { Leftsvg('big ml-auto') }
                </button>
              ))}
            </>
          )}
        </section>
      </section>
    </nav>
  )
}

export default Navbar