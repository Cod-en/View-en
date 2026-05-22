"use client"
import Link from "next/link"
import { useEffect, useState } from "react"
import style from "./../(auth)/auth.module.css"
import { useUser } from "@/context/UserProvider"
import { useSocket } from "@/context/SocketContext"
import { email as emails , tels } from "@/utils/env"
import { classToggle } from "@/components/functions"
import { useVariables } from "@/context/VariableContext"
import { ChatInput, Input } from "@/components/InputPack"
import { LowerCase , FirstCase } from "@/utils/functions"
import { callSvg, Leftsvg, loaderCircleSvg, Mailsvg, PlaySvg, renderSupportSvg, Searchsvg } from "@/components/svgPack"

const Support = () => {
  const { user } = useUser()
  const { socket , status } = useSocket()
  const [ loading , setLoading ] = useState(false)
  const [ name , setName ] = useState( user?.name || '' )
  const [ response , setResponse ] = useState({ type: 'error' , message: '' })
  const { email , support , supportType , setEmail , setSupport , setSupportType } = useVariables()
  const options = [ 'REPORT' , 'MESSAGE' , 'ENQUIRY' , 'FEEDBACK' ]

  const handleNameChange = ( e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement >) => {
    if (loading) return
    const value = e.target.value
    setName( user ? user.name : value.replaceAll('  ', ' ') )
  }

  const handleMailChange = ( e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement >) => {
    if (loading) return
    const value = e.target.value.trim()
    setEmail( user?.email ? user.email : value )
  }

  const handleSupportChange = ( e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement >) => {
    if (loading) return
    const value = e.target.value.replaceAll('  ', ' '); setSupport( value )
  }

  const handleSubmit = (e: React.FormEvent ) => {
    e.preventDefault()
    if (loading) return
    setResponse({ type: 'error' , message: '' })
    if ( status === 'Failed' ) return setResponse({ type: 'error' , message: 'Please restore internet connection and try again.' })
    if ( status === 'Trying' ) return setResponse({ type: 'error' , message: 'Attempting to connect to network. Please try again soon.' })
    if ( status === 'Disconnected' ) return setResponse({ type: 'error' , message: 'Unstable internet connection.' })
    if ( !socket ) return setResponse({ type: 'error' , message: 'Server is temporarily down. Please try again later.' })

    setLoading( true );
    socket.emit('get-support' , {
      name,
      email,
      content: support,
      type: supportType,
      senderId: user?.id,
    })
  }

  useEffect(()=>{
    setLoading(false)
    setName( user?.name || '' )
    setResponse({ type: 'error' , message: '' })
    if ( user?.type === 'OWNER' ) {

    } else {
      socket?.on('sent-support', ()=>{
        setSupport('')
        setLoading( false )
        setResponse({ type: 'success' , message: 'Support request sent successfully. View-en will respond as soon as possible.' })
      })
      socket?.on('get-support:error', ({ error }: { error: string }) => {
        setLoading( false )
        setResponse({ type: 'error' ,  message: error })
      })
    }
    return () => {
      socket?.off('sent-support')
      socket?.off('get-support:error')
    }
  }, [ user ])

  if ( user?.type === 'OWNER' ) return (
    <>
    </>
  )

  return (
    <>
      <form className={style.form} style={{ gap: '25px' }}>
        <h2 className="text-[2em] logo-holder" style={{ gap: '5px' }}> View-<strong>en</strong> support </h2>
        <Input value={name} name='name' classes={style.input} onChange={handleNameChange} placeholder="Username" />
        <Input value={email} name='name' classes={style.input} onChange={handleMailChange} placeholder={`Email${ user ? ' ( optional )' : '' }`} />
        <ChatInput value={support} classes={`overflow ${style.input}`} onChange={handleSupportChange} placeholder={`Start ${LowerCase(supportType)}`} style={{ padding: '8px 20px' , maxHeight: '175px' , minHeight: '100px' , borderBottomLeftRadius: '10px' }}/>

        <div className="w-full pr-2.5 flex flex-col gap-2.5">
          {!user && <span className="self-end font-medium">Access <Link href='/support/live' style={{ color: 'var(--loadingBar)' }}> convenient comunication </Link> when you <Link href='/signup' style={{color: 'var(--purple)', fontWeight: '600', whiteSpace: 'nowrap'}}>sign up</Link></span>}
          <p className={style[response.type]} style={{ width: '100%' }}> {response.message} </p>
        </div>

        <menu className={style.contact}>
          <menu onClick={()=> classToggle( `.${style.contact} menu` , style.active )}>
            <span>{ Leftsvg('BIG rotate-90') }</span>
            <div>
              { options.map(( type: string , i: number ) => (
                <p key={i} onClick={()=> setSupportType( type )}> {renderSupportSvg( type )} {FirstCase(type)} </p>
              ))}
            </div>
          </menu>
          <button style={{ color: 'var(--secondary)' }} disabled={loading} onClick={handleSubmit}> { loading ? loaderCircleSvg() : renderSupportSvg( supportType ) } {FirstCase( supportType )} </button>
        </menu>
        
        <h3 className="flex gap-4 flex-col items-center">
          <p>Or</p>
          <div className="flex gap-5 flex-wrap items-center justify-around">
            <a href={`mailto:${ emails }`} className="flex gap-2 items-center" style={{ fontWeight: 600 }}>{Mailsvg()} <span> Mail us </span></a>
            <a href={`tel:${ tels?.trim() }`} className="flex gap-2 items-center" style={{ fontWeight: 600 }}>{callSvg()} <span> Call us </span></a>
            <Link href='/help/faq' className="flex gap-2 items-center" style={{ fontWeight: 600 }}> {Searchsvg('BIG stroke-[currentColor]')} Browse FAQ </Link>
            <Link href='/support/live' className="flex gap-2 items-center" style={{ fontWeight: 600 }}> {PlaySvg('p-px stroke-[currentColor]')} Live Support </Link>
          </div>
        </h3>
      </form>
    </>
  )
}

export default Support