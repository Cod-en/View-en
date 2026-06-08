"use client"
import { ViewenLogo } from "./Header"
import { Ellipses } from "./LoadingBar"
import { useEffect, useState } from "react"
import { useRoutes } from "@/context/RouteProvider"
import { ArrowSvg, LeafSvg, Prosvg } from "./svgPack"
import { useCommunity } from "@/context/CommunityContext"
import { Activitytimeline, Collaborators, Orgmember, Project, Projectmember } from "@/../types"

import main from '@/app/(user)/dashboard/dashboard.module.css'
import styles from '@/app/plans/plans.module.css'

type ORG = Orgmember
type LEAFS = Project
type MEMBER = Projectmember
type COLLABS = Collaborators
type ACTIVITY = Activitytimeline

type COMPONENT = { isOrg?: boolean , isProject?: boolean }

const String = ({ turn , txts } : { turn?: boolean , txts: string | React.ReactNode }) => {
  return (
    <div className={main.invicible}>
      {ArrowSvg( turn ? 'rotate-180' : '' )}
      <p> {txts} </p>
    </div>
  )
}

export const Invicble = ({ isOrg , isProject }: { isOrg?: boolean , isProject?: boolean }) => {
  return (
      <div className={main.invicible}>
        {ArrowSvg()}
        <p> This { isProject ? 'project' : isOrg ? 'organization' : 'user' } information is not visible to the public </p>
      </div>
    )
  }

export const OrgsRenderer = ({ isOrg }: COMPONENT ) => {
  const { slug } = useRoutes()
  const { getUserProperty } = useCommunity()

  const [ error , setError ] = useState('')
  const [ orgs , setOrgs ] = useState<ORG[]>([])
  const [ loading , setLoading ] = useState(false)

  const userType = isOrg ? 'organization' : 'user'
  const loadText = <> Searching {userType} { isOrg ? 'members' : 'organizations' } {<Ellipses />} </>
  const emptyText = `This ${userType} ${ !isOrg ? 'is not a member of any organization' : 'has no member' }.`

  useEffect(()=>{
    const run = async() => {
      const org = await getUserProperty({ key: 'orgs' , slug , setError , setLoading })
      if ( org ) setOrgs( org as ORG[] )
    }
    run()
  }, [])

  return error ? <String txts={error} />
    : loading ? <String txts={loadText} />
    : !orgs.length ? <String txts={emptyText} />
    : (
      <div>
      </div>
    )
}

export const LeafsRenderer = ({ isOrg }: COMPONENT ) => {
  const { slug } = useRoutes()
  const { getLeafs , getUserProperty } = useCommunity()

  const [ error , setError ] = useState('')
  const [ errors , setErrors ] = useState('')
  const [ loading , setLoading ] = useState(false)
  const [ leafs , setLeafs ] = useState<LEAFS[]>([])
  const [ isLoading , setIsLoading ] = useState(false)
  const [ members , setMembers ] = useState<MEMBER[]>([])

  const wait = loading || isLoading
  const empty = !leafs.length && !members.length

  const userType = isOrg ? 'organization' : 'user'
  const loadText = <> Searching {userType} leafs {leafs.length ? 'membership' : ''} {<Ellipses />} </>
  const emptyText = `This ${userType} ${ leafs.length ? 'is not a member of any project' : 'has no leafs'}.`

  useEffect(()=>{
    const run = async() => {
      const leafs = await getLeafs({ slug , setError , setLoading })
      const members = await getUserProperty({ key: 'members' , slug , setError: setErrors , setLoading: setIsLoading })
      if ( leafs ) setLeafs( leafs )
      if ( members ) setMembers( members as MEMBER[] )
    }
    run()
  }, [])

  return (
    <div className="flex px-5 flex-2 min-w-[50vw] justify-center">
    { wait || empty || ( !leafs.length && error ) || ( errors && !members.length ) ? (
      <section className={styles.hero}>
        <div className={styles.svgs}>
          <p>{ArrowSvg('big')}</p>
          <p style={{ borderRadius: '15px 15px 5px 5px' }}><ViewenLogo loop /></p>
          <p>{Prosvg('big')}</p>
        </div>
        <div>
          <h2 className="logo-holder" style={{ fontSize: '2.5em' }}> <strong>Leafs</strong></h2>
          <p className="font-semibold"> { error ? error : errors ? errors : wait ? loadText : emptyText } </p>
          {LeafSvg('-top-2 -rotate-45 self-center')}
        </div>
      </section>
    ) : <></> }
    </div>
  )
}

export const MembersRenderer = () => {
  const { slug } = useRoutes()
  const { getLeafProperty } = useCommunity()

  const [ error , setError ] = useState('')
  const [ loading , setLoading ] = useState(false)
  const [ members , setMembers ] = useState<MEMBER[]>([])

  const loadText = <> Searching project members {<Ellipses />} </>
  const emptyText = `This project has no members.`

  useEffect(()=>{
    const run = async() => {
      const members = await getLeafProperty({ key: 'members', slug , setError , setLoading })
      if ( members ) setMembers( members as MEMBER[] )
    }
    run()
  }, [])

  return error ? <String txts={error} />
    : loading ? <String txts={loadText} />
    : !members.length ? <String txts={emptyText} />
    : (
    <div>
    </div>
    )
}

export const ActivityRenderer = ({ isOrg , isProject }: COMPONENT ) => {
  const { slug } = useRoutes()
  const { getLeafProperty , getUserProperty } = useCommunity()

  const [ error , setError ] = useState('')
  const [ loading , setLoading ] = useState(false)
  const [ activity , setActivity ] = useState<ACTIVITY[]>([])

  const userType =  isProject ? 'project' : isOrg ? 'organization' : 'user'
  const loadText = <> Searching {userType} activity {<Ellipses />} </>
  const emptyText = `This ${userType} has no activity.`

  useEffect(()=>{
    const run = async() => {
      const userAct = isProject ? [] : await getUserProperty({ key: 'activity', slug , setError , setLoading })
      const projAct = !isProject ? [] : await getLeafProperty({ key: 'activity', slug , setError , setLoading })
      setActivity( isProject ? projAct as ACTIVITY[] : userAct as ACTIVITY[] )
    }
    run()
  }, [])

  return error ? <String txts={error} />
    : loading ? <String txts={loadText} />
    : !activity.length ? <String txts={emptyText} />
    : (
      <div>
      </div>
    )
}

export const CollabsRenderer = ({ isOrg , isProject }: COMPONENT ) => {
  const { slug } = useRoutes()
  const { getLeafProperty , getUserProperty } = useCommunity()

  const [ error , setError ] = useState('')
  const [ loading , setLoading ] = useState(false)
  const [ collaborators , setCollaborators ] = useState<COLLABS[]>([])

  const userType =  isProject ? 'project' : isOrg ? 'organization' : 'user'
  const loadText = <> Searching {userType} collaborat{ isProject ? 'ors' : 'ions' } {<Ellipses />} </>
  const emptyText = `This ${userType} has no collaborat${ isProject ? 'ors' : 'ions' }.`

  useEffect(()=>{
    const run = async() => {
      const userCollab = isProject ? [] : await getUserProperty({ key: 'activity', slug , setError , setLoading })
      const projCollab = !isProject ? [] : await getLeafProperty({ key: 'activity', slug , setError , setLoading })
      setCollaborators( isProject ? projCollab as COLLABS[] : userCollab as COLLABS[] )
    }
    run()
  }, [])

  return error ? <String turn txts={error} />
    : loading ? <String turn txts={loadText} />
    : !collaborators.length ? <String turn txts={emptyText} />
    : (
      <div>
      </div>
    )
}