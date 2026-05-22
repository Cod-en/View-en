'use client'
import Link from 'next/link'
import styles from './plans.module.css'
import { ViewenLogo } from '@/components/Header'
import { useUser } from '@/context/UserProvider'
import { Ellipses } from '@/components/LoadingBar'
import { useEffect, useRef, useState } from 'react'
import { ProjectSubscriptions } from '../../../types'
import { classAdd, classRemove, pick } from '@/components/functions'
import { FileSvg, Leftsvg, VoiceSvg } from '../glass/components/svgPack'
import { ArrowSvg, BulbSvg, cancelSvg, checkmarkSvg, Csssvg, DashboardSvg, Devsvg, GlobeSvg, LeafSvg, Linksvg, loaderCircleSvg, MenuShortSvg, Moresvg, NotificationSvg, OrgSvg, Packssvg, PlaySvg, PlugSvg, Prosvg, Reactsvg, renderSubscription, Searchsvg, SettingSvg, ShieldSvg, Sparksvg, Sunsvg, SupportSvg, TypeScriptsvg } from '@/components/svgPack'

type FAQ = {
  answer: string
  question: string
}

const Plans = () => {
  const { user } = useUser()
  const code = 'AbQ1-Xyyp345'
  const [ phase , setPhase ] = useState(0)
  const [ stage , setStage ] = useState(0)
  const [ value , setValue ] = useState('')
  const [ pause , setPause ] = useState(false)
  const [ shown , setShown ] = useState(false)
  const [ text , setText ] = useState('Enter code to search for or create co-editting sessions.')

  const ready = code === value
  const nearEnd = phase === 2
  
  const Click = ( className: string ) => {
    const focus = pick(className)
    if (!focus) return
    focus.classList.add(styles.clicked)
    setTimeout(()=> focus.classList.remove(styles.clicked), 50 )
  }

  const colors = [ 'loadingBar' , 'bright' ,  'burn' , 'green' , 'primary' , 'taint']
  const fallbackPlans: ProjectSubscriptions[] = [
    { id: '1' , tag: 'BASIC' , price: 0 , discount: 0 , editors: 1 , maxMembers: 2 , maxViewKeys: 10 },
    { id: '1' , tag: 'STANDARD' , price: 0 , discount: 0 , editors: 3 , maxMembers: 10 , maxViewKeys: 50 },
    { id: '1' , tag: 'DEVELOPMENT' , price: 0 , discount: 0 , editors: 7 , maxMembers: 25 , maxViewKeys: 100 },
    { id: '1' , tag: 'PRO' , price: 0 , discount: 0 , editors: 15 , maxMembers: 75 },
    { id: '1' , tag: 'MAX' , price: 0 , discount: 0 , editors: 25 , maxMembers: 200 },
  ]
  const fallbackOrgPlans: ProjectSubscriptions[] = [
    { id: '1' , tag: 'BASIC' , price: 0 , discount: 0 , editors: 1 , maxMembers: 5 , maxViewKeys: 25 },
    { id: '1' , tag: 'STANDARD' , price: 0 , discount: 0 , editors: 5 , maxMembers: 20 , maxViewKeys: 50 },
    { id: '1' , tag: 'DEVELOPMENT' , price: 0 , discount: 0 , editors: 10 , maxMembers: 50 , maxViewKeys: 100 },
    { id: '1' , tag: 'PRO' , price: 0 , discount: 0 , editors: 20 , maxMembers: 125 },
    { id: '1' , tag: 'MAX' , price: 0 , discount: 0 , editors: 40 , maxMembers: 250 },
  ]

  const questions: FAQ[] = [
    { question: 'What is the difference between Individual, Project, and Organization plans?', answer: 'Individual plans allow you to join and participate in projects on View-en. Project plans apply to a single project and define how many editors, members, and view keys that project can support. Organization plans extend these limits across multiple projects and members within an organization, offering higher capacity and collaboration control.' },

    { question: 'Can I cancel or change plans at any time?' , answer: 'Yes. View-en plans are flexible—you can upgrade, downgrade, or cancel at any time. Changes take effect based on your billing cycle and current usage.'},
    
    { question: 'What do editors, members, and view keys mean?', answer: 'Editors are users who can actively modify a project settings. Members are users who can access or collaborate within a project or organization. View keys are limited access tokens that allow external users to view a project without editing permissions.' },

    { question: 'How do I choose the right plan for my needs?', answer: 'You can choose plans based on your priorities, team size and load level. Leafs with larger tasks, members or urgency may require higher plans compared to personal, medium-sized ones. Public view limitations could also be considered in case of beta testings or showcasing portfolio.' },

    { question: 'What happens when I upgrade my plan?', answer: 'Upgrading increases your limits instantly—more editors, more members, and more view keys. Your existing projects and data remain unchanged, but you gain access to expanded capacity immediately.' },

    { question: 'What happens when I downgrade my plan?', answer: 'Downgrading reduces your limits. If your current usage exceeds the new plan limits, you may need to remove members or reduce usage before the downgrade fully applies.' },

    { question: 'Can I switch between Project and Organization plans?', answer: 'No. Project plans are strictly for regular users creating projects. Organizational plans are for users registered as organizations on View-en' },

    { question: 'How often am I billed for a plan?', answer: 'Plans are billed on a monthly or yearly basis depending on your selected billing cycle. You can choose to enable or disable recurring billing at any time from your account or leaf settings.' },

    { question: 'What happens if I exceed my plan limits?', answer: 'If you reach your plan limits (editors, members, or view keys), you will need to upgrade your plan or reduce usage before adding more users or access.' },

    { question: 'Are free plans available?', answer: 'Yes. BASIC project plans are available with limited capacity, allowing you to get started with small teams and minimal collaboration needs.' }
  ]


  // const QuestionSet = ({ faq }: { faq: FAQ }) => 

  const PlanCard = ({ index , plan }: { index: number , plan: ProjectSubscriptions }) => {
    const color = colors[index] || 'primary'
    const charge = plan.price / plan.maxMembers || 0
    const getColor = ( num: number ) => `rgb(from var(--${color}) r g b / .${num})`
    const style = { backgroundColor: getColor(6) , boxShadow: `0 10px 20px ${getColor(35)}, 0 2px 5px ${getColor(15)}` }

    return (
      <section className={styles.card}>
        <div className={styles['large-tag']}>
          <span style={style}>{renderSubscription(plan.tag)}</span>
          <p>{plan.tag.toLocaleUpperCase()}</p>
        </div>
        <div className={styles.main}>
          <div className={styles['plan-rate']} style={style}>
            <span>/USER</span><span>{charge.toFixed(2)}</span>
          </div>
          <h3 style={{ color: `var(--${color})` }}> For Start-ups</h3>
          <p><span className='justify-center'>{plan.editors}</span> admin maximum capacity </p>
          <p><span className='justify-center'>{plan.maxMembers}</span> members maximum capacity </p>
          <p>{ plan.maxViewKeys ? <span>{plan.maxViewKeys}</span> : checkmarkSvg()} { !plan.maxViewKeys ? 'Unlimited' : 'maximum' } public sighting </p>
          { !plan.maxViewKeys && <p>{checkmarkSvg()} Optional view-key </p> }
          <p>{checkmarkSvg()} Glass co-editting </p>
          <p>{checkmarkSvg()} Cloud Code-Storage </p>
          <p>{checkmarkSvg()} Preview Logs </p>
          <div className={styles.price}>
            <span>{plan.price.toFixed(2)}</span>
            <h3> Get {plan.tag.toLocaleLowerCase()} plan </h3>
          </div>
        </div>
      </section>
    )
  }

  const ThirdCardHeader = () => {
    return (
      <>
        <ViewenLogo className='min-h-[20px!important]  min-w-[20px!important]'/>
        <menu>{MenuShortSvg()}</menu>
        <button>{Leftsvg('rotate-180')}</button>
        <button>{Leftsvg()}</button>
        <div>
          <p>Search workspace</p> {Searchsvg('BIG')}
        </div>
        <button>{Sparksvg()}</button>
        <menu>{VoiceSvg()}</menu>
      </>
    )
  }

  const FirstCardHeader = () => {
    return (
      <div className={styles.header}>
        <button>{Leftsvg()}</button>
        <div>
          <p>Search workspace</p> {Searchsvg('BIG')}
        </div>
        <button>{Sparksvg()}</button>
        <menu>{VoiceSvg()}</menu>
        <menu>{ArrowSvg()}</menu>
        <menu>{Sunsvg()}</menu>
        <menu>{DashboardSvg()}</menu>
      </div>
    )
  }

  const Editor = ({ child = <></> }: { child?: React.ReactNode }) => {
    return (
      <div className='flex h-full'>
        <section className={styles.Bar} >
          <span className={styles.marker}></span>
          {FileSvg()}{Searchsvg()}{BulbSvg()}{PlugSvg()}{Moresvg()}{OrgSvg('mt-auto')}{SettingSvg()}
        </section>

        <div className={styles.card}>
          <div className={styles.title}> 
            <h3> {SettingSvg('p-px')} .env {cancelSvg('p-1')}</h3>
            <h2> {TypeScriptsvg('p-px')} functions.tsx {cancelSvg('p-1')}</h2>
            <h3> {Csssvg('var(--home)', 'BIG')} plans.module.css {cancelSvg('p-1')}</h3>
            <h3 className='border-r'> {Reactsvg()} page.jsx {cancelSvg('p-1')}</h3>
            <section> {PlaySvg('p-px')} {GlobeSvg('p-px')} {Moresvg()} </section>
          </div>
          
          <div className={styles.area}>
            <div className='p-[5px!important]'>
              <p> {'src > components > '} {Reactsvg()} {' functions.tsx > classAdd'} </p>
              {child}
            </div>
            <section className='w-11 min-w-11 h-full' style={{ boxShadow: 'rgba(0, 0, 0, 0.2) 3px 0 8px inset, rgba(0, 0, 0, 0.1) 3px 1px 15px 2px inset' }}></section>
          </div>
        </div>
      </div>
    )
  }

  // First card useEffect
  useEffect(()=>{
    if ( !nearEnd ) classRemove(`.${styles['first-card']}`, styles.hidden)
    else {
      setStage(0)
      classAdd(`.${styles['first-card']}`, styles.hidden)
    }
  }, [ phase ])

  useEffect(()=>{
    if ( phase !== 1 || pause ) return
    else if ( stage < 6 ) setTimeout(()=> setStage( v => v + 1 ), 1000 )
    else setPhase(2)

    if ( stage === 2 ) setTimeout(()=> Click('#grant'), 500)
  }, [ pause , phase , stage ])

  // second card useEffect
  useEffect(()=>{
    if ( !nearEnd ) classRemove(`.${styles['second-card']}`, styles.hidden)
    else {
      setValue('')
      setShown(false)
      classAdd(`.${styles['second-card']}`, styles.hidden)
      setText('Enter code to search for or create co-editting sessions.')
    }
  }, [ phase ])

  useEffect(()=>{
    if ( phase !== 0 || pause ) return
    else if (!shown) setTimeout(()=> setShown(true), 500)
    else if ( value !== code ) setTimeout(() => setValue( prev => code.substring(0, prev.length + 1 )), 300 )
    else {
      Click('#stage-progress')
      setText('Searching for sessions')
      setTimeout(()=> setPhase(1), 1500)
      setTimeout(()=> setShown(false), 1000)
    }
  }, [ pause , phase , shown , value ])

  // Third card useEffect
  useEffect(()=>{
    if ( nearEnd ) {
      setTimeout(()=> setPhase(0), 7500 )
      classAdd(`.${styles['third-card']}`, styles.hidden )
    }
    else {
      classRemove(`.${styles['third-card']}`, styles.hidden)
    }
  }, [ phase ])

  // main page useEffect
  useEffect(()=>{
    const animationTimeline = ( identifier: string ) => {
      const end = window.innerHeight - 200
      const focus = pick( `.${identifier}` )
      const scrolltracker = focus.getBoundingClientRect().y
      const setOpacity = ( num: number ) => focus.style.opacity = `${num}`
      if ( scrolltracker <= end && scrolltracker + focus.offsetHeight >= 200 ) setOpacity(1)
      else if ( scrolltracker + focus.offsetHeight >= 100 ) setOpacity(0.5)
      else setOpacity(0)
    }
    const fadeIn = () => {
      [ styles.hero , styles.plans , styles.single , styles.questions , `${styles.plans}:nth-last-child(4)`].map( item => animationTimeline(item))
    }
    window.addEventListener('resize', fadeIn)
    window.addEventListener('scroll', fadeIn)
    return () => {
      window.removeEventListener('resize', fadeIn)
      window.removeEventListener('scroll', fadeIn)
    }
  }, [])

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.svgs}>
          <p>{Packssvg()}</p>
          <p style={{ borderRadius: '15px 15px 5px 5px' }}><ViewenLogo loop /></p>
          <p>{Prosvg('big')}</p>
        </div>
        <div>
          <h2> Accelerate your ideas with your most convenient plan. </h2>
          <p> Mobilize your project with services from the view-en network. </p>
          {ArrowSvg('-top-2 -rotate-90 self-center')}
        </div>
      </section>

      <section className={styles.plans}>
        <div className={styles.text}>
          {GlobeSvg()}
          <p> Mobilize your leaf with </p>
          <h2> Individual Plans </h2>
        </div>
        <div className={styles.cards}>
          { fallbackPlans.map(( plan: ProjectSubscriptions , i: number ) => <PlanCard key={i} index={i} plan={plan} />)}
        </div>
      </section>

      <section className={styles.single}>
        <div className={styles.text}>
          <h2> Build without restrictions {BulbSvg()}</h2>
          <p> Mobilize your glass account for direct co-editting with glass for viewen leafs, local-stored projects and virtual workspaces </p>
        </div>
        <div className={styles.illustration}>
          <section className={`${styles['second-card']} ${styles.box}`}>
            <section className={styles.holder}>

              <div className={styles.header}>
                <ViewenLogo className='min-h-[20px!important]  min-w-[20px!important]'/>
                <menu>File</menu>
                <menu>Edit</menu>
                <menu>Help</menu>
                <menu>{MenuShortSvg()}</menu>
                <button className='ml-auto'>{Leftsvg('rotate-180')}</button>
                <button>{Leftsvg()}</button>
              </div>
                
              <div className='flex h-full'>
                <div className={`${styles.bar} ${ shown ? styles.active : ''}`}>
                  <section>{FileSvg()}{Searchsvg()}{BulbSvg()}{Devsvg()}{GlobeSvg()}{LeafSvg()}</section>
                  <section style={{ boxShadow: '0 4px 8px 3px rgba(0, 0, 0, 0.25), 0 2px 20px 5px rgba(0, 0, 0, 0.15)' }}>
                    <h2> CO-EDITTING {Moresvg()} </h2>
                    <div className={styles.input}>
                      <div>
                        <p autoFocus> { value || "Enter Code" } </p>
                        <span> {Sparksvg('BIG')} </span>
                      </div>
                      <button id='stage-progress'> { stage > 5 ? 'Leave Session' : stage > 3 ? 'Joinning' : ready ? 'Requesting' : 'Join session'} { ready && stage < 6 && loaderCircleSvg()} </button>
                      <button> Start session </button>
                    </div>
                    <p className='text-center self-center opacity-[0.8]'> {text} { ready && !pause && <Ellipses />} </p>
                  </section>
                </div>

                <section className={styles.card}>
                  <div className={styles.title}> 
                    <h2>
                      <ViewenLogo className='stale stroke-[currentColor] min-h-[20px!important]  min-w-[20px!important]'/> Welcome {cancelSvg('p-1')}
                    </h2>
                  </div>
                  <div className={styles.area}></div>
                </section>
              </div>
            </section>
          </section>
          
          <section className={`${styles['first-card']} ${styles.box}`}>
            <section className={styles.holder}>
              <FirstCardHeader />
              <div className="flex h-full">
                <section className={styles.card}>
                  <div className={styles.title}> 
                    <h3> plans.module.css {cancelSvg('p-1')}</h3>
                    <h3> {SettingSvg('p-px')} .env {cancelSvg('p-1')}</h3>
                    <h3> {Reactsvg()} Header.jsx {cancelSvg('p-1')}</h3>
                    <h2> {Reactsvg()} page.jsx {cancelSvg('p-1')}</h2>
                    <section> {PlaySvg('p-px')} {GlobeSvg('p-px')} {Moresvg()} </section>
                  </div>
                  <div className={styles.area}>
                    <div>
                      <p> {'src > app > plans > page.jsx'} </p>
                      <ul>
                        <li> <p>use client</p> </li>
                        <li> import <span>react</span> from <p>react</p> </li>
                        <li> import <span>styles</span> from <p>./plans.module.css</p></li>
                        <li> import <span>{'{ pick }'}</span> from <p>./../utils/functions.ts</p></li>
                        <li> import <span>{'{ Input }'}</span> from <p>'@/components/InputPack'</p></li>
                        <li> import <span>{'{ ViewenLogo }'}</span> from <p>'@/components/Header'</p></li>
                        <li> import <span>{'{ useUser }'}</span> from <p>'@/context/UserProvider'</p></li>
                      </ul>
                    </div>
                    <section className='w-17 min-w-17 h-full' style={{ boxShadow: 'rgba(0, 0, 0, 0.2) 3px 0 8px inset, rgba(0, 0, 0, 0.1) 3px 1px 15px 2px inset' }}></section>
                  </div>
                </section>
                <section className={`${styles.pop} ${stage > 0 && stage < 3 ? styles.active : '' }`}>
                  {cancelSvg(styles.svg)}
                  <h2>New session Request {Linksvg('big')}</h2>
                  <button className='bg-(--purple)' id='grant'>Grant</button>
                  <button className='bg-(--burn)'>Decline</button>
                </section>
                <section className={`${styles.popsicle} ${ stage > 2 ? styles.active : '' }`}>
                  { stage === 4 ? checkmarkSvg() : loaderCircleSvg() }
                  <p>{
                    stage === 3 ? 'Granting session permit' :
                    stage === 4 ? 'New member granted access.' :
                    stage === 5 ? 'Onboarding new member' :
                    'Action complete'
                    } { stage !== 4 && <Ellipses /> } </p>
                </section>
              </div>
            </section>
          </section>

          <section className={`${styles['third-card']} ${styles.box}`}>
            <section className={`${styles.holder} ${styles.desktop}`}>
              <div className={styles.header}>
                <ThirdCardHeader />
                <menu>{ArrowSvg()}</menu>
                <menu>{Sunsvg()}</menu>
                <menu>{DashboardSvg()}</menu>
              </div>
              <Editor child={(
                <section className={styles.note}>{ShieldSvg()} {ArrowSvg()} Active editting </section>
              )} />
            </section>

            <section className={`${styles.holder} ${styles.mobile}`}>
              <div className={styles.header}><ThirdCardHeader /></div>
              <Editor />
            </section>
          </section>
          <div className={styles['plan-rate']}>
            <span>/MONTH</span><span>{(7.5).toFixed(2)}</span>
          </div>
        </div>
        <div className={styles.actions}>
          <button> Mobilize Account </button>
          <Link href='/glass'> {Linksvg()} Try Glass </Link>
          <button onClick={()=> setPause( p => !p )}> { pause ? PlaySvg('min-h-6') : '| |' } </button>
        </div>
      </section>

      <section className={styles.plans}>
        <div className={styles.text}>
          {OrgSvg('-left-[25px!important]')}
          <p> Mobilize your team with </p>
          <h2> Organization Plans </h2>
        </div>
        <div className={styles.cards}>
          { fallbackOrgPlans.map(( plan: ProjectSubscriptions , i: number ) => <PlanCard key={i} index={i} plan={plan} />)}
        </div>
      </section>
      
      <section className={styles.questions}>
        <section>
          <div className={styles.svgs + ' w-fit flex-col ml-10 top-40'} style={{ position: 'sticky' }}>
            <p>? ?</p>
            <p style={{ width: 'fit-content' , borderRadius: '15px 15px 5px 5px' }}>{VoiceSvg( true , true , 'p-1 min-w-10 min-h-10')}</p>
            <p>{Searchsvg()}</p>
          </div>
        </section>
        <section style={{ flex: 2 , minWidth: '275px' }}>
          <h2> Resolve answers to your questions {Packssvg('min-w-8 min-h-8 mb-1')}</h2>
          <p className='text-[16px] font-semibold'> Get Support regarding View-en plans and options on our help pages, FAQs, live chat and direct messaging. </p>
          <div className={styles.sets}>
            {questions.map(( faq: FAQ , i: number ) => {
              const h2Ref = useRef<HTMLDivElement>(null)
              const divRef = useRef<HTMLDivElement>(null)
              const [ height , setHeight ] = useState(20)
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
                <div key={i} className={styles.set} style={{ maxHeight: maxHeight }}>
                  <h2 ref={h2Ref} onClick={()=> setDisplay( d => !d )}> {Searchsvg()} {faq.question}</h2>
                  <p ref={divRef} className={ display ? styles.active : '' }>{faq.answer}</p>
                </div>
              )
            })}
          </div>
          <div style={{ gap: '5px' }}>
            <Link href='/faq' className={styles.special}>{Linksvg('BIG')} More FAQs </Link>
            <Link href='/support/live'>{VoiceSvg()}</Link>
            <Link href='/support'>{SupportSvg()}</Link>
          </div>
        </section>
      </section>
    </>
  )
}

export default Plans
