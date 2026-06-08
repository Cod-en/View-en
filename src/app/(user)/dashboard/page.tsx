"use client"
import Link from "next/link"
import { useEffect, useState } from "react"
import { User } from "@/../types"
import main from './dashboard.module.css'
import { useUser } from "@/context/UserProvider" 
import { useCommunity } from "@/context/CommunityContext"
import { GlobeSvg, HandShakeSvg, Linksvg, OrgSvg } from "@/components/svgPack"
import { CollabsRenderer, Invicble, LeafsRenderer, OrgsRenderer } from "@/components/CommunityPack"

type USER = User | null

export const OverView = ({ slug }: { slug?: string }) => {
  const { getUser } = useCommunity()
  const { user , error: err , loading: booting } = useUser()

  const isUser = slug === user?.name || !slug
  
  const [ error , setError ] = useState('')
  const [ loading , setLoading ] = useState(false)
  const [ client , setClient ] = useState<USER>( isUser ? user : null )

  const isOrg = client?.type === 'ORG'

  useEffect(()=>{
    if (!slug) return
    const populate = async () => {
      const target = await getUser({ slug , setError , setLoading })
      setClient(target)
    }
    populate()
  })

  return (
    <>
      <div className={main.packs}>
        <div className={main.packs}>
          <div className={`${main.not} ${main.pack}`}>
            <h2> About </h2>
            { client?.about ? <p> { client?.about }</p>
            : !isUser ? <p className="flex gap-2 my-auto items-center"> No information </p>
            : <Link className="flex gap-2 my-auto items-center" href='/profile'> Add information {Linksvg('big')} </ Link> }
          </div>

          <div className={main.pack} style={{ flex: '2' , minHeight: '175px' }}>
            <h2> { isOrg ? GlobeSvg() : OrgSvg() } { isOrg ? 'Members' : 'Organizations' } </h2>
            { !client?.visible ? <Invicble isOrg={isOrg} />
            : <OrgsRenderer isOrg={isOrg} /> }
          </div>
          
          <div className={`${main.not} ${main.pack}`}>
            <h2 className="self-end pr-[15%]"> {HandShakeSvg()} Collaborations </h2>
            { !client?.visible ? <Invicble isOrg={isOrg} />
            : <CollabsRenderer /> }
          </div>
        </div>
      </div>
      
      <div className={main.set}>
        <LeafsRenderer />
        <div className={main.packs}></div>
      </div>
    </>
  )
}

export default function Dashboard() {
  return <OverView />
} 