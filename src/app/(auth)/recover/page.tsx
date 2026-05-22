"use client"
import Link from "next/link"
import style from './../auth.module.css'
import { useEffect, useState } from "react"
import { ViewenLogo } from "@/components/Header"
import { useUser } from "@/context/UserProvider"
import { signIn, signOut } from "next-auth/react"
import { Ellipses } from "@/components/LoadingBar"
import { useRouter, useSearchParams } from "next/navigation"
import { Input , PasswordInput, PasswordTypeToggle } from "@/components/InputPack"
import { GoogleG , Githubsvg , DiscordSvg, LogInSvg, SettingSvg } from "@/components/svgPack"

type PasswordTypes = 'text' | 'password'

const Recover = () => {
  const { user } = useUser()
  const [ key, setKey ] = useState('')
  const [ name, setName ] = useState('')
  const [ pass, setPass ] = useState('')
  const [ email, setEmail ] = useState('')
  const [ error , setError ] = useState('')
  const [ password, setPassword ] = useState('')
  const [ loading, setLoading ] = useState(false)
  const [ type , setType ] = useState<PasswordTypes>('password')
  const [ types , setTypes ] = useState<PasswordTypes>('password')
  const [ response, setResponse ] = useState({ type: "error" , text: "" })

  const router = useRouter()
  const param = useSearchParams()
  const code = param.get( "code" )
  const paramMail = param.get( "email" )
  const paramPass = param.get( "password" )
  const [ finishing ,setFinishing ] = useState({ type: "error" , message: "" , status: "idle" })

  const buffer = () => {
    setError('')
    setResponse({ type: "error" , text: "" })
    if (!name) return setError('Please enter username for recovery.')
    if (!key) return setError('Please fill in user passkey field.')
    return 'okay'
  }

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement >) => {
    if (loading) return
    const { value } = e.target
    setName( value.replaceAll('  ', ' '))
  }

  const handleKeyChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement >) => {
    if (loading) return
    const { value } = e.target
    setKey( value.trim().replace(/[^0-9]/g, ""))
  }

  const handleMailChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement >) => {
    if (loading) return
    setEmail( e.target.value.trim())
  }

  const handlePassChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement >) => {
    if (loading) return
    const { value } = e.target
    setPass( value.trim())
  }

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement >) => {
    if (loading) return
    const { value } = e.target
    setPassword( value.trim())
  }

  const GoogleRecovery = async ( e: React.FormEvent ) => {
    e.preventDefault()
    if ( buffer() !== 'okay' ) return

    setLoading(true)
    document.cookie = `cookiepass=${key}; path=/; max-age=300`;
    document.cookie = `cookiename=${name}; path=/; max-age=300`;
    document.cookie = `recovery_mode=true; path=/; max-age=300`;
    const res = await signIn('google', { redirect: false })
    if (res?.error) setError(res.error)
    setLoading(false)
  }

  const GithubRecovery = async ( e: React.FormEvent ) => {
    e.preventDefault()
    if ( buffer() !== 'okay' ) return

    setLoading(true)
    document.cookie = `cookiepass=${key}; path=/; max-age=300`;
    document.cookie = `cookiename=${name}; path=/; max-age=300`;
    document.cookie = `recovery_mode=true; path=/; max-age=300`;
    const res = await signIn('github', { redirect: false })
    if (res?.error) setError(res.error)
    setLoading(false)
  }

  const DiscordRecovery = async ( e: React.FormEvent ) => {
    e.preventDefault()
    if ( buffer() !== 'okay' ) return

    setLoading(true)
    document.cookie = `cookiepass=${key}; path=/; max-age=300`;
    document.cookie = `cookiename=${name}; path=/; max-age=300`;
    document.cookie = `recovery_mode=true; path=/; max-age=300`;
    const res = await signIn('discord', { redirect: false })
    if (res?.error) setError(res.error)
    setLoading(false)
  }

  const handleRecovery = async (e: React.FormEvent) => {
    e.preventDefault()
    if ( buffer() !== 'okay' ) return
    if ( !email ) return setResponse({ type: 'error' , text: 'Email is required for recovery.' })

    setLoading(true)
    const attempt = await fetch('/api/auth/recover', {
      method: "POST",
      body: JSON.stringify({ name , password , email , passkey: key })
    })

    const contentType = attempt.headers.get('content-type')

    if (!contentType || !contentType.includes('application/json')) {
      setLoading(false)
      setResponse({ type: 'error' , text: 'Unexpected server error. Try again later'})
      return
    }

    const next = await attempt.json()
    if ( attempt.ok ) return setResponse({ type: 'success' , text: next?.message || `OTP has been sent to ${email}. Confirm recovery from email.` })
    setResponse({ type: 'error' , text: next?.error || 'Failed to initiate account recovery.' })

    setLoading(false)
  }

  useEffect(()=>{
    const finishRecovery = async () => {
      if ( !paramPass && !paramMail && !code ) return
      
      setLoading( true )
      setFinishing({ type: 'static', message: '' , status: 'recovering' })
      
      if ( !code ) return setFinishing({ type: 'error' , message: 'No OTP code deected. Try recovery process again.' , status: 'failed' })
      if ( !paramMail ) return setFinishing({ type: 'error' , message: 'Email is required for recovery.' , status: 'failed' })
      if ( !paramPass ) setFinishing({ type: 'static' , message: 'No password detected using fallback password.' , status: 'recovering'})

      const attempt = await fetch('/api/auth/recover', {
        method: 'PATCH',
        body: JSON.stringify({
          code,
          email: paramMail,
          password: paramPass,
        })
      })

      const contentType = attempt.headers.get('content-type')

      if (!contentType || !contentType.includes('application/json')) {
        setLoading(false)
        setFinishing({ type: 'error' , message: 'Unexpected server error. Try again later' , status: 'failed'})
        return
      }

      const res = await attempt.json()

      if ( !attempt.ok ) return setFinishing({ type: 'error' , message: res?.error || 'Failed to finalize recovery' , status: 'failed' })
      setFinishing({ type: 'success' , message: 'Account recovered succesfully. Signing you in.' , status: 'finishing' })
    
      const { name , password } = res

      const finish = await signIn('credentials', {
        name,
        password,
        redirect: false
      })
      
      if ( finish?.error ) setFinishing({ type: 'error' , message: 'Failed to sign in automatically. Please sign in manually.' , status: 'unfinished'})
      else router.push('/dashboard')
    }

    finishRecovery()
  }, [])

  useEffect(()=>{
    if ( finishing.status === 'failed' ) {
      setLoading( false )
      router.replace('/recover')
    } else if ( finishing.status === 'unfinished' ) {
      signOut()
      setLoading( false )
      router.replace('/signin')
    }
  }, [ finishing ])

  return (
    <>
      <section className={style.recovering}>
      </section>

      <form className={style.form}>
        <h2 className="mb-5 text-[2em] font-bold logo-holder"> Account <strong>Recovery</strong></h2>
        <div className={style.input}>
          <Input value={name} name='name' onChange={handleNameChange} placeholder="Viewer name" />
        </div>

        <PasswordInput value={key} classes={style.input} placeholder="Passkey" onChange={handleKeyChange} />
        
        <p className={style.error}> { error } </p>
        <section className={style.oauth}>
          <div className={style.input}>
            <Input value={email} name="email" type="email" onChange={handleMailChange} placeholder="Enter user email" />
          </div>
          <div className={style.input}>
            <Input value={password} type={type} onChange={handlePasswordChange} placeholder="Enter new password" />
            <PasswordTypeToggle type={type} setType={setType}/>
          </div>
          <div className={style.input}>
            <Input value={pass} type={types} onChange={handlePassChange} placeholder="Confirm Password" />
            <PasswordTypeToggle type={types} setType={setTypes}/>
          </div>
        </section>

        <div className={style.regular}>
          <p className={style[response.type]}> { response.text } </p>
          <button disabled={loading} onClick={handleRecovery}>
            <ViewenLogo animate={loading} loop={loading} className='min-w-[24px!important] min-h-[24px!important]' />
            { loading ? "Recovering" : "Recover" }
            { loading && <Ellipses /> }
        </button>
        </div>
        <p><span> Or </span></p>
        <button disabled={loading} className="bg-(--green)" onClick={GoogleRecovery}> {GoogleG('', 'white')} <span> Recover with </span> Google </button>
        <button disabled={loading} className="bg-(--black)" onClick={GithubRecovery}> {Githubsvg()} <span> Recover with </span> Github </button>
        <button disabled={loading} className="bg-(--primary)" onClick={DiscordRecovery}> {DiscordSvg()} <span> Recover with </span> Discord </button>
        <p className={style.alt}> Remember password? 
          { !user && <Link href='/signin'> {LogInSvg()} Sign in </Link> }
          { user && <Link href='/settings'> {SettingSvg()} Settings </Link> }
        </p>
      </form>
    </>
  )
}

export default Recover
