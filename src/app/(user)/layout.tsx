"use client"
import Link from "next/link"
import Image from "next/image"
import { useEffect } from "react"
import { User } from "../../../types"
import main from "./../main.module.css"
import { ViewenLogo } from "@/components/Header"
import { useUser } from "@/context/UserProvider"
import { useRoutes } from "@/context/RouteProvider"
import { pick , pickAll } from "@/components/functions"
import { ArrowSvg, DashboardSvg, GlobeSvg, Linksvg, OrgSvg, Padlocksvg, renderSubscription, renderType, SettingSvg, UnlockSvg } from "@/components/svgPack"

export const UserHead = ({ target }: { target?: User }) => {
  const { user: client } = useUser()

  const user = target || client
  const isUser = user === client
  const isOrg = user?.type === 'ORG'

  return (
    <div className={main['user-head']}>
      <section style={{ gap: '15px' , flex: '1' }}>
        <button className={main.image}>
          { user?.icon ? <Image width={28} alt='user icon' src={user?.icon} /> : isOrg ? OrgSvg() : GlobeSvg()}
          {/* <Image width={28} height={28} alt='user icon' src={user?.icon ?? '/logo.png'} /> */}
        </button>
        <menu style={{ gap: '15px' }}>
          <h2>
            {user?.name}
            <span> { !user?.visible ? Padlocksvg() : UnlockSvg() }</span>
            <span> { user?.status ?? isUser ? 'Set job status' : 'Unknown status' } </span>
          </h2>
          <menu style={{ gap: '7px 20px' , maxWidth: '600px' , flexWrap: 'wrap' , flexDirection: 'row' }}>
            <p> Add media handles {Linksvg('BIG')} </p>
          </menu>
        </menu>
      </section>
      <section>
        { isOrg && <span> {renderSubscription(user.tag)} {user.tag ?? 'Get plan'} </span> }
        <span>{renderType(user?.type)} {user?.type}</span>
      </section>
    </div>
  )
}

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { route } = useRoutes()
  const routes = ['dashboard' , 'leafs' , 'activity' , 'profile']
  const string = ( letter: 'a' | 'p') => `.${main.groups} .${main.tabs} ${letter}`

  useEffect(()=>{
    const getClass = () => {
      const tracker = pick(string('p'))
      const links = pickAll(string('a'))
      const link = links[routes.indexOf( route )] as HTMLElement
      
      if ( !link || !tracker ) return console.log('missing')
      const { offsetLeft , offsetWidth } = link
      tracker.style.width = `${offsetWidth}px`
      tracker.style.left = `${offsetLeft}px`
    }

    getClass()
    window.addEventListener('resize', getClass)
    return ()=> window.removeEventListener('resize', getClass)
  }, [ route ])

  return (
    <section className={main.groups}>
      <UserHead />

      <div className={main.tabs}>
        <Link href='/dashboard'> {DashboardSvg()} Dashboard </Link>
        <Link href='/leafs'> <ViewenLogo viewBox='0 0 325 325' className={`stale stroke-(--color) ${main.svg}`} /> Leafs </Link>
        <Link href='/activity'> {ArrowSvg('p-px')} Activity </Link>
        <Link href='/profile'> {SettingSvg('p-px')} Settings </Link>
        <p />
      </div>

      <section className={main.tab}>
        { children }
      </section>
    </section>
  )
}

export default Layout