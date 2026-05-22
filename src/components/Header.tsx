import Link from "next/link"
import { signOut } from "next-auth/react"
import { useUser } from "@/context/UserProvider"
import { useTheme } from "@/context/ThemeContext"
import { useRoutes } from "@/context/RouteProvider"
import { useVariables } from "@/context/VariableContext"
import { classAdd, classToggle, RemoveOtherClass } from "@/components/functions"
import { Booksvg, ShuffleSvg, Helpsvg, MenuShortSvg, Nightsvg, ReshuffleSvg, Prosvg, Rocketsvg, SupportSvg, Sunsvg, Linksvg, GlobeSvg, Searchsvg, AppSvg, LogInSvg, DashboardSvg, SettingSvg, NotificationSvg, dblChecksvg, DeleteSvg, ArrowSvg, LogoutSvg } from "./svgPack"

type GuestChildren = {
  link: string
  address: string
  svg?: React.ReactNode
}

export const ViewenLogo = ({ className = '', viewBox = "0 0 300 300", full = false, animate = true, loop = false }: { className?: string, viewBox?: string, full?: boolean, animate?: boolean, loop?: boolean }) => {

  const style = {
    animationDuration: loop ? '4s' : '1s',
    animationIterationCount: !loop ? '1' : 'infinite',
  }

  return (
    <span className="logo-holder whitespace-nowrap" style={{ flexWrap: 'nowrap', pointerEvents: full ? 'all' : 'none' }}>
      <svg viewBox={viewBox} xmlns="http://www.w3.org/2000/svg" fill="none" className={`logo ${className}`}>
        <g className='first' style={{ ...style, animationName: animate ? loop ? 'thirdloop' : 'third' : '' }}>
          <path d={/*"M 120 60C 80 90, 80 210, 120 240C 160 210, 160 90, 120 60Z"*/ "M 150 60C 90 110, 90 210, 150 240C 210 210, 210 110, 150 60Z"} stroke="var(--purple)" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
        </g>

        <g className='base'>
          <path
            d="M 150 60C 90 110, 90 210, 150 240C 210 210, 210 110, 150 60Z" stroke="var(--taint)" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
        </g>

        <g className='third' style={{ ...style, animationName: animate ? loop ? 'firstloop' : 'first' : '' }}>
          <path
            d={/*"M 180 60C 140 90, 140 210, 180 240C 220 210, 220 90, 180 60Z"*/ "M 150 60C 90 110, 90 210, 150 240C 210 210, 210 110, 150 60Z"} stroke="var(--bright)" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      {full && <span>View-<strong>en</strong></span>}
    </span>
  )
}

const Header = () => {
  const { user } = useUser()
  const { route } = useRoutes()
  const notifications = []
  const { setSmartShowing } = useVariables()
  const { mode, toggle, docsTheme, setDocsTheme } = useTheme()

  const changeSmartView = () => {
    setSmartShowing('notifications')
    setTimeout(() => classAdd('nav', 'inView'), 100)
  }

  const GuestNavOptions = ({ id, svg, link, address = '', children }: GuestChildren & { id: string, children?: GuestChildren[] }) => {
    return (
      <menu id={id}>
        {children?.length ? (
          <button onClick={() => { window.innerWidth > 650 && RemoveOtherClass(`#${id}`, 'active', 'header menu'); classToggle(`#${id}`, 'active') }}>
            {svg} {link}
            {address && <Link href={address} className='head-link'></Link>}
          </button>
        ) : <Link href={address} className='a w-full pr-4 min-w-40' style={{ gap: '15px' }}> {svg} {link} </Link>
        }
        {children?.length ? (
          <div>
            {children?.map((child: GuestChildren, i: number) => (
              <Link key={i} href={child.address}> {child.svg} {child.link} </Link>
            ))}
            <Link href={address}> Visit {link.toLocaleLowerCase()} {Linksvg('BIG')} </Link>
          </div>
        ) : <></>}
      </menu>
    )
  }
  return (
    <header>
      <Link href='/'><ViewenLogo full={true} className="min-w-[36px!important] min-h-[36px!important]" /></Link>
      <section>
        { !user ? (
          <section id="guest-nav" className="overflow">
            <GuestNavOptions id='docs' link='Docs' address='/docs' svg={Booksvg('isBig')} children={[
              { link: 'View-en Glass', address: '/docs/glass', svg: AppSvg() },
              { link: 'Coding variations', address: '/docs/variations', svg: ReshuffleSvg('min-w-6 min-h-6') },
              { link: 'Live code-editting', address: '/docs/co-editting', svg: Rocketsvg('isBig') },
              { link: 'Integrations', address: '/docs/integrations', svg: ShuffleSvg('stroke-[currentColor]') },
            ]} />
            <GuestNavOptions id='views' link='Leafs' address='/sights' svg={<ViewenLogo animate={false} className='min-w-[25px!important] min-h-[25px!important]' />} />
            <GuestNavOptions id='community' link='Community' address='/community' svg={GlobeSvg()} />
            <GuestNavOptions id='help' link='Help' address='/help' svg={Helpsvg()} children={[
              { link: 'Terms and policy', address: '/help/terms', svg: <ViewenLogo className='min-w-[24px!important] min-h-[24px!important]' /> },
              { link: 'Signing in', address: '/help/start-up', svg: LogInSvg() },
              { link: 'Plans', address: '/help/plans', svg: Prosvg('BIG') },
              { link: 'FAQ', address: '/help/faq', svg: Searchsvg('BIG') },
            ]} />
            <GuestNavOptions id='contact' link='Support' address='/support' svg={SupportSvg()} />
            <div className="hidden themes">
              <Link href='/signin' className='plans'> {LogInSvg('min-w-[24px!important]')} Sign in</Link>
              <Link href='/signup' className='plans'> {<ViewenLogo className='min-w-[24px!important] min-h-[24px!important]' />} Sign up</Link>
              <button onClick={toggle} style={{ width: 'fit-content', borderColor: 'var(--foreground)' }}>{mode === 'dark' ? Sunsvg() : Nightsvg()}</button>
            </div>
          </section>
        ) : (
          <section id="notification-nav">
            <div className="text-(--light)" style={{ gap: '10px' }}>
              <button onClick={changeSmartView} className="p-1 border-2 bg-(--primary) rounded-full hover:text-[var(--primary)!important]" style={{ boxShadow: '0 0 10px 1px #0000002f' }}>{MenuShortSvg('p-px')}</button>
              <button className="p-1 border-2 bg-(--primary) rounded-full hover:text-[var(--primary)!important]" style={{ boxShadow: '0 0 10px 1px #0000002f' }}>{dblChecksvg('BIG')}</button>
              <button className="p-1 border-2 bg-(--primary) rounded-full hover:text-[var(--primary)!important]" style={{ boxShadow: '0 0 10px 1px #0000002f' }}>{DeleteSvg('BIG')}</button>
            </div>
            {notifications.length ? (
              <></>
            ) : (
              <div className='pt-7 px-3 font-bold text-(--primary)'> {NotificationSvg('mr-2.5')} No new notifications. </div>
            )}
          </section>
        )}
        <section id="user-nav">
          {!user && <Link href='/signin'> {LogInSvg('min-w-6 min-h-6 px')} Sign in </Link>}
          {!user && <Link href='/signup'> <ViewenLogo className='min-w-[24px!important] min-h-[24px!important]' /> Sign up </Link>}
          {user && <Link href='/dasboard'> {DashboardSvg('', 'currentColor', 'currentColor')} Dashboard </Link>}
          {user && <Link href='/profile'> {SettingSvg('mx-0.5 p-px')} Settings </Link>}
          {user && <Link href='/glass'> {ArrowSvg('p-px')} Open Glass </Link>}
          <div className="themes">
            <button className={mode === 'light' ? 'activated' : ''} onClick={() => mode === 'dark' && toggle()}> {Sunsvg()} </button>
            <button className={mode === 'light' ? '' : 'activated'} onClick={() => mode === 'light' && toggle()}> {Nightsvg()} </button>
            {route === 'docs' && <button className={docsTheme === 'enable' ? 'activated' : ''} onClick={() => setDocsTheme(prev => prev === 'enable' ? 'disable' : 'enable')}> {Booksvg('BIG')} </button>}
            {user && <button className='sign-out' onClick={() => signOut()}> {LogoutSvg()} </button>}
          </div>
        </section>
        {user && <button className="noti actions" onClick={() => { RemoveOtherClass('#notification-nav', 'active', 'header .active'); classToggle('#notification-nav', 'active') }}> {NotificationSvg('BIG')} </button>}

        <Link href='/plans' className='plans'> {Prosvg('BIG')} Plans {user?.tag && user?.tag !== 'NONE' ? `- ${user.tag}` : ''}</Link>

        <button id="menu" className="actions" onClick={() => { RemoveOtherClass('#guest-nav', 'active', 'header .active'); classToggle(user ? 'nav' : '#guest-nav', user && window.innerWidth > 500 ? 'inView' : 'active') }}> {MenuShortSvg()} </button>

        <button className="actions" onClick={() => { RemoveOtherClass('#user-nav', 'active', 'header .active'); classToggle('#user-nav', 'active') }}> {user?.name[0] || 'G'} </button>
      </section>
    </header>
  )
}

export default Header
