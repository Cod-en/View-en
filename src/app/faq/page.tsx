"use client"
import Link from "next/link"
import faq from "./faq.module.css"
import main from "@/app/main.module.css"
import { Faq as faqs } from "@/../types"
import { useFAQ } from '@/context/FAQContext'
import { LowerCase } from "@/utils/functions"
import style from "@/app/docs-help.module.css"
import { useUser } from "@/context/UserProvider"
import styles from "@/app/plans/plans.module.css"
import { Ellipses } from "@/components/LoadingBar"
import { useEffect, useRef, useState } from "react"
import { ChatInput, Input } from "@/components/InputPack"
import { classAdd, classRemove, classToggle, pick } from "@/components/functions"
import { loaderCircleSvg, BulbSvg, LogInSvg, Searchsvg, SupportSvg, ArrowSvg, Infosvg, NetworkSvg, Leftsvg, BadgeSvg, FlagSvg, DeleteSvg, checkmarkSvg } from "@/components/svgPack"

type FAQProps = 'unaswered' | 'question' | 'category' | 'ask'
type Inputs = React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>

export const QuestionCard = ({ set }: { set: faqs }) => {
  const h2Ref = useRef<HTMLDivElement>(null)
  const divRef = useRef<HTMLDivElement>(null)
  const [ height , setHeight ] = useState(56)
  const [ display , setDisplay ] = useState(false)

  const h2Height = h2Ref?.current?.offsetHeight
  const divHeight = divRef?.current?.offsetHeight
  const maxHeight = `${ height + 25 }px`

  const reset = () => {
    if ( !divHeight || !h2Height ) return
    setHeight( display ? divHeight + h2Height + 5 : h2Height + 5 || 25 )
  }
  
  useEffect( reset , [ display ])

  useEffect(()=> setHeight( h2Ref?.current?.offsetHeight || 20 ), [])

  return (
    <div className={faq.set} style={{ maxHeight: maxHeight }}>
      <h2 ref={h2Ref} onClick={()=> setDisplay( d => !d )}> {Searchsvg()} {set.question}</h2>
      <p ref={divRef} className={ display ? faq.active : '' }>{set.answer}</p>
    </div>
  )
}

const FAQ = () => {
  const { user } = useUser()
  const { faqs , error , loading: isLoading , setRetry } = useFAQ()
  
  const [ search , setSearch ] = useState('')
  const [ result , setResult ] = useState(faqs)
  const [ loading , setLoading ] = useState(false)
  const [ target , setTarget ] = useState<FAQProps>('question')
  const [ categories , setCategories ] = useState<string[]>([])
  const [ response, setResponse ] = useState({ type: "error" , text: "" })
    
  const srch = LowerCase(search)
  const isAdmin = user?.type === 'OWNER'
  const targets: FAQProps[] = isAdmin ? [ 'question', 'category', 'ask' , 'unaswered' ] : [ 'question', 'category', 'ask' ]

  const resolve = () => {
    if ( target === 'unaswered' ) return [ ...faqs.filter( faq => !faq.answer ), ...faqs.filter( faq => faq.answer )]
    else return faqs
  }

  const filterCategory = ( text?: string ) => {
    const value = LowerCase(text) ?? srch
    const filtered = faqs.filter( faq => {
      if ( faq.category.find( cat => cat.includes(value)) && faq.answer ) return faq
    })
    return filtered
  }

  const filterQuestions = ( text?:string ) => {
    const value = LowerCase(text) ?? srch
    const neutral = value.startsWith('!') || value.startsWith('?') ? value.slice(1) : value

    if ( value === '!' ) return faqs.filter( faq => faq.answer )
    if ( value === '?' ) return faqs.filter( faq => !faq.answer )
    const filtered = faqs.filter( faq => {
      const ques = LowerCase(faq.question)
      if ((ques.includes(neutral) || neutral.includes(ques)) && ( value.startsWith('!') ? faq.answer : !faq.answer )) return faq
    })
    return filtered
  }

  const combine = ( text?: string ) => {
    const checked: faqs[] = []
    const value = LowerCase(text) ?? srch
    const indirect = filterCategory( value )
    const direct = faqs.filter( faq => {
      const ques = LowerCase(faq.question)
      if ((ques.includes(value) || value.includes(ques)) && faq.answer ) return faq
    })
    
    const all = [ ...direct , ...indirect ]
    all.filter( faq => {
      if (!checked.find( f => f.question === faq.question)) checked.push(faq)
    })
    return checked
  }

  const renderSvg = ( prop: FAQProps ) => {
    if ( prop === 'unaswered' ) return FlagSvg()
    else if ( prop === 'question' ) return ArrowSvg('p-px')
    else if ( prop === 'category' ) return BadgeSvg('BIG')
    else return BulbSvg('mb-0.5')
  }

  const handleFAQSearch = (e: Inputs) => {
    const value = e.target.value.replaceAll('  ', ' ')

    setSearch( value )
    if ( !value ) setResult(resolve())
    else if ( target === 'category' ) setResult(filterCategory(value))
    else if ( target === 'unaswered' ) setResult(filterQuestions(value))
    else setResult(combine( value ))

    if ( target === 'ask' ) setResponse({ type: 'static' , text: '' })
  }

  const handleAsk = () => {
    if ( loading || !user ) return
  }

  const handleReport = () => {
    if ( loading || !user ) return
  }

  const reset = ()=>{
    let checked: string[] = []

    faqs.map( h => h.category.map( cat => {
      const inIt = checked.includes( cat )
      !inIt && checked.push( cat ) // removes dupilcate
    }))
    setResult( faqs )
    setCategories( checked )
  }

  const ReplyCard = ({ set }: { set: faqs }) => {
    const [ error , setError ] = useState('')
    const [ show , setShow ] = useState(false)
    const [ display , setDisplay ] = useState(false)
    const [ loading , setLoading ] = useState(false)
    const [ categories , setCategories ] = useState('')
    const [ text , setText ] = useState( set.answer ?? '')

    const handleChange = (e: Inputs) => {
      const value = e.target.value.replaceAll('  ', ' ')
      if ( !isAdmin ) return
      setText( value )
    }

    const changeCategories = (e: Inputs) => {
      const value = e.target.value.replaceAll('  ', ' ')
      if ( !isAdmin ) return
      setCategories( value )
    }

    const handleDelete = async () => {
      if ( !isAdmin || loading ) return
      
      setLoading(true)
      try {
        
      } catch {
        setError('Failed to delete.')
      }
      setLoading(false)
    }

    const handleReply = async () => {
      if ( !isAdmin || loading ) return

      setError('')
      setLoading(true)
      try {
        
      } catch {
        setError('Failed to reply.')
      }
      setLoading(false)
    }

    return (
      <div className={faq.set}>
        <h2 onClick={()=> setDisplay( d => !d )}> {Searchsvg()} {set.question}</h2>
        <div className={`flex-col ${ display ? faq.active : '' }`}>
          <ChatInput value={ text } maxHeight='110px' classes="overflow" placeholder="Answer question" onChange={handleChange}  style={{ maxHeight: '110px' }} />
          <span>{ error }</span>
          <menu className={`${ show ? faq.show : '' }`}>
            <Input value={categories} onChange={changeCategories} placeholder="Add categories. Seperate categories with a comma (,)" />
            <menu>
              <button className={`${ show ? faq.hover : '' }`} disabled={loading} onClick={()=> setShow( p => !p )}>{ !show ? BadgeSvg('BIG') : checkmarkSvg() }</button>
              <button disabled={loading} onClick={handleDelete}>{DeleteSvg()}</button>
              <button disabled={loading}>{BulbSvg()}</button>
              <button disabled={loading} onClick={handleReply}>{ loading ? loaderCircleSvg() : ArrowSvg('rotate-45')}</button>
            </menu>
          </menu>
        </div>
      </div>
    )
  }

  const StaticPage = () => {
    return (
      <div className='px-2.5 pb-10 pt-15 min-h-[60vh] flex flex-1 min-w-full gap-25 flex-col justify-center items-center font-semibold' style={{ minWidth: 'calc(100vw - 50px)' }}>
        <h2 className="flex flex-wrap gap-y-4 gap-x-10 text-[2.25em] text-center items-center">{Searchsvg('min-w-10 min-h-10')}
          { target === "ask" ? "Let's hear you out." : target === 'unaswered' ? "We're good to go." : 'Could not find question.'}
        </h2>
        <p className='text-[15px] text-center'>
          { target ==="ask" ? (
            <>
              We hope to answer your question as clearly as possible. Click the arrow button to <button onClick={handleAsk} style={{ color: 'var(--foreground)' }}>ask</button>.
            </>
            ) : target === 'unaswered' ? 'No question found. Try clearing search or add a new question.' : (
            <>
              Try loading more questions, asking with AI or <Link href='/support/live' style={{ color: 'var(--foreground)' }}> get live support </Link>
            </>
          )}
        </p>
      </div>
    )
  }

  useEffect(()=>{
    let scroll = window.scrollY
    const checkRecede = () => {
      if ( window.scrollY < scroll ) {
        classAdd(`.${faq.banner}`, faq.recede )
        classAdd(`.${faq.search}`, faq.recede )
      }
      else {
        classRemove(`.${faq.banner}`, faq.recede )
        classRemove(`.${faq.search}`, faq.recede )
      }
    }

    const checkScroll = ( a: string , b: string , c: number ) => {
      const parent = pick(b)
      const child = pick(`.${a}`)
      const y = child?.getBoundingClientRect().y ?? 0
      const top = parent?.getBoundingClientRect().y ?? 0
      const check = top >= y && window.scrollY < scroll
      if ( top >= c || check ) classRemove(`.${a}`, faq.fixed )
      else classAdd(`.${a}`, faq.fixed )
    }

    const scrollEvent = () => {
      checkScroll(faq.banner, `#${faq.banner}`, 50 )
      checkScroll(faq.search, `.${faq.searchbar}`, 140 )
      checkScroll(`${faq.searchbar} .${faq.nav}`, `.${faq.searchbar}`, 140 )
      checkRecede()
    }

    const recedeEvent = () => {
      checkRecede()
      scroll = window.scrollY
    }

    scrollEvent()
    window.addEventListener('scroll', scrollEvent )
    window.addEventListener('scrollend', recedeEvent )
    return ()=> {
      window.removeEventListener('scroll', scrollEvent )
      window.removeEventListener('scrollend', recedeEvent )
    }
  }, [])
  useEffect( reset , [ faqs ])

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.svgs}>
          <p>{SupportSvg('big')}</p>
          <p style={{ borderRadius: '15px 15px 5px 5px' }}>{Searchsvg('p-1.5 min-w-11 min-h-11')}</p>
          <p>{Infosvg()}</p>
        </div>
        <div>
          <h2 className="text-[2em] font-bold logo-holder"> <strong>FAQ</strong></h2>
          <p> View-en self-service. Search. Learn. Ask. </p>
          {ArrowSvg('-top-2 -rotate-90 self-center')}
        </div>
      </section>

      <div id={faq.banner}>
        <section className={faq.banner}>
          { categories.map( category => <span key={category} onClick={()=>{ setSearch(category); setTarget('category'); setResult(filterCategory(category))}}>{category}</span>)}
        </section>
      </div>
      
      <div className={faq.searchbar}>
        <div className={faq.search}>
          { target === 'ask' ?
            <section className={faq.ask}>
              <ChatInput value={search} onChange={handleFAQSearch} maxHeight='35px' placeholder='Ask new Question with AI' classes="overflow" style={{ maxHeight: '100px' }}/>
              <div>
                <button onClick={handleReport}> {FlagSvg()} </button>
                <button onClick={()=> classToggle(`.${faq.nav}`, faq.inView )}> {Infosvg()} </button>
                <button onClick={handleAsk}> { loading ? loaderCircleSvg() : ArrowSvg('rotate-45') } </button>
              </div>
            </section>
            : <Input value={search} placeholder={`Search ${target}`} onChange={handleFAQSearch} />
          }
          <span>
            <button onClick={()=>classToggle(`.${faq.search} .${faq.div}`, faq.active)}>{renderSvg(target)}</button>
            <button onClick={()=> classToggle(`.${faq.search}`, faq.hidden)}>{Searchsvg()}</button>
          </span>
          <div className={faq.div}>
            {targets.map(( x )=> <button key={x} onClick={()=> setTarget(x)}> {renderSvg(x)} {x}</button>)}
          </div>
        </div>
        <section className={`overflow ${faq.nav}`}>
          { response.text && target === 'ask' && <p className={`${main[response.type]} py-5 pl-2.5 flex gap-2.5 items-center font-semibold text-center`}> {response.text} </p>}
          { !user && <Link href='/signin' className="py-5 pl-2.5 flex gap-2.5 items-center font-semibold text-center" style={{ color: 'var(--purple)'}}> {LogInSvg()} Login to ask question. </Link>}
        </section>
      </div>

      <section className={style.page}>
        <section className={faq.main}>
          <div className={faq.questions}>
            {result.length ? result.map(( set: faqs , i: number )=> target === 'unaswered' ? <ReplyCard key={i} set={set} /> : <QuestionCard key={i} set={set} />) : <StaticPage />}
          </div>
          <button disabled={isLoading} className="flex gap-2.5 mt-auto flex-wrap items-center justify-center" onClick={()=> setRetry( v => !v )}>
            { isLoading ? loaderCircleSvg('BIG') : error ? NetworkSvg() : Leftsvg('rotate-90 BIG')}
            <span>{ isLoading ? <>Fetching more FAQ<Ellipses /></> : error || 'Load more FAQ' }</span>
          </button>
        </section>
      </section>
    </>
  )
}

export default FAQ
