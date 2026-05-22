import Link from "next/link"
import { ViewenLogo } from "./Header"
import { year } from "@/utils/functions"
import { useEffect, useState } from "react"
import leaf from "./../app/leaves.module.css"
import { useRoutes } from "@/context/RouteProvider"
import { AppSvg, ArrowSvg, BadgeSvg, ChartSvg, Devsvg, DiscordSvg, GlobeSvg, LeafSvg, LogInSvg, OrgSvg, Packssvg, Padlocksvg, Searchsvg, ShieldSvg, Sparksvg, Xsvg, Youtubesvg } from "./svgPack"

export function BaseLeaf ({ className = '' , animate = true , loop = false }: { className?: string , animate?: boolean , loop?: boolean }) {

  const { route } = useRoutes()
  const [ position , setPosition ] = useState< 'fixed' | 'absolute' >('fixed')

  const managePosition = () => {
    if (['help', 'docs'].includes(route) && position === 'fixed' ) setPosition('absolute')
    if (!['help', 'docs'].includes(route) && position === 'absolute' ) setPosition('fixed')
  }

  managePosition()
  useEffect( managePosition , [ route ])
  
  const style = {
    position: position,
    animationDuration: loop ? '4s' : '2s',
    animationIterationCount: !loop ? '1' : 'infinite',
  }

  return (
    <section id={leaf["base-leaf"]} className={className}>
      <div style={{ ...style , rotate: '-15deg' }}>
      </div>
      <div className={leaf["first-leaf"]} style={{ ...style , animationName: animate ? loop ? 'firstleafloop' : 'firstleaf' : '' }}>
        <section>
          <span className='bottom-[-3%]' style={{ height: '30%' }}></span>
          <span className='mr-[1%] bottom-[-3%]' style={{ height: '50%' }}></span>
          <span className='mr-[3%] bottom-[-2%]' style={{ height: '62%' }}></span>
          <span className='mr-[5%] bottom-[1%]' style={{ height: '72%' }}></span>
          <span className='bottom-[7%]' style={{ height: '60%' , rotate: '-5deg' }}></span>
        </section>
      </div>
      <div className={leaf['last-leaf']} style={{ ...style , rotate: '35deg' , animationName: animate ? loop ? 'lastleafloop' : 'lastleaf' : ''}}>
        <section>
          <span className='bottom-[-3%]' style={{  height: '30%' }}></span>
          <span className='mr-[1%] bottom-[-3%]' style={{ height: '50%' }}></span>
          <span className='mr-[3%] bottom-[-2%]' style={{ height: '62%' }}></span>
          <span className='mr-[5%] bottom-[1%]' style={{ height: '72%' }}></span>
          <span className='bottom-[7%]' style={{ height: '60%' , rotate: '-5deg' }}></span>
        </section>
      </div>
    </section>
  )
}

export default function Footer () {
  return (
    <footer>
      <div className="min-w-35">
        <Link href='/'><ViewenLogo full={true} /></Link>
        <p className="mt-2 flex gap-4 items-center">
          <a href="http://discord.com" target="_blank" rel="noopener noreferrer">{DiscordSvg()}</a>
          <a href="http://x.com" target="_blank" rel="noopener noreferrer">{Xsvg('p-[2.5px]')}</a>
          <Link href="/community/view-en"><ViewenLogo className="stale min-w-[24px!important] min-h-[24px!important] stroke-[currentColor!important]" animate={false} /></Link>
          <a href="http://youtube.com" target="_blank" rel="noopener noreferrer">{Youtubesvg()}</a>
        </p>
      </div>
      <section>
        <div>
          <Link href='/docs/previewer'> {AppSvg()} Previewer </Link>
          <Link href='/docs/shortcuts'> {Sparksvg('BIG')} No-code helps </Link>
          <Link href='/docs/modules'> {Devsvg()} Code Modules </Link>
        </div>
        <div>
          <Link href='/help/start-up'> {LogInSvg()} Start-up </Link>
          <Link href='/help/profiles'> {OrgSvg()} Profiles </Link>
          <Link href='/help/security'> {ShieldSvg()} Security </Link>
          <Link href='/help/recovery'> {Padlocksvg()} Recovery </Link>
          <Link href='/help/faq'> {Searchsvg('BIG')} FAQs </Link>
        </div>
        <div>
          <Link href='/plans'> {Packssvg()} Plans and pricing </Link>
          <Link href='/help/leaf'> {LeafSvg()} Leafs guide </Link>
          <Link href='/help/services'> {BadgeSvg('BIG stroke-[3] stroke-[currentColor] fill-[none!important]')} Services </Link>
        </div>
        <div>
          <Link href='/help/terms'> Terms and policies </Link>
          <Link href='/help/interactions'> {ArrowSvg()} Interactions </Link>
          <Link href='/help/about'> {GlobeSvg()} About Us </Link>
        </div>
        <div>
          <Link href='/help/leaf-analytics'> {ChartSvg('min-w-6 min-h-6')} Leaf Analytics </Link>
        </div>
      </section>
      <div className="min-w-full text-end"> © {year} View-en. <a className="owner" href="https://cod-en-ywpx.vercel.app" target="_blank" rel="noopener noreferrer">Cod-<span>en+</span></a></div>
    </footer>
  )
}