"use client"
import Link from "next/link"
import { useState } from "react"
import validator from "validator"
import style from './../auth.module.css'
import { getCsrfToken, signIn } from "next-auth/react"
import { ViewenLogo } from "@/components/Header"
import { Ellipses } from "@/components/LoadingBar"
import { useSocket } from "@/context/SocketContext"
import { useVariables } from "@/context/VariableContext"
import { Input , PasswordTypeToggle } from "@/components/InputPack"
import { GoogleG , Githubsvg , DiscordSvg , LogInSvg, OrgSvg, BadgeSvg } from "@/components/svgPack"

type PasswordTypes = 'text' | 'password'

const Signup = () => {
  const [ name, setName ] = useState('')
  const { ready , socket } = useSocket()
  const [ error, setError ] = useState('')
  const { isOrg , setIsOrg } = useVariables()
  const [ password, setPassword ] = useState('')
  const [ loading, setLoading ] = useState(false)
  const [ type , setType ] = useState<PasswordTypes>('password')
  const [ response, setResponse ] = useState({ type: "static" , text: "" })

  const handleNameChange = ( e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement >) => {
    if (loading) return
    const  value = e.target.value.trim(); setName( value )
    if ( ready && value.length < 1 ) socket?.emit("name-search")
  }

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement >) => {
    if (loading) return
    const { value } = e.target
    setPassword( value.trim())
  }

  const GoogleSignUp = async ( e: React.FormEvent ) => {
    setLoading(true)
    e.preventDefault()
    document.cookie = `login=true; path=/; max-age=300`;
    document.cookie = `isOrg=${isOrg}; path=/; max-age=300`;
    const res = await signIn('google', { redirect: false })
    if (res?.error) setError(res.error)
    setLoading(false)
  }

  const GithubSignUp = async ( e: React.FormEvent ) => {
    setLoading(true)
    e.preventDefault()
    document.cookie = `login=true; path=/; max-age=300`;
    document.cookie = `isOrg=${isOrg}; path=/; max-age=300`;
    const res = await signIn('github', { redirect: false })
    if (res?.error) setError(res.error)
    setLoading(false)
  }

  const DiscordSignUp = async ( e: React.FormEvent ) => {
    setLoading(true)
    e.preventDefault()
    document.cookie = `login=true; path=/; max-age=300`;
    document.cookie = `isOrg=${isOrg}; path=/; max-age=300`;
    const res = await signIn('discord', { redirect: false })
    if (res?.error) setError(res.error)
    setLoading(false)
  }

  const handleSignup = async (e: React.FormEvent) => {
    let finish
    setError('')
    e.preventDefault()
    if (!name) return setError('Please enter username.')
    if (!password) return setError('Please fill in user password field.')
    if ( password.length < 8 ) return setError( 'Password is too short.' )
    if ( name.trim().length < 4 ) return setError( 'Username is too short.' )
    if ( !validator.isStrongPassword(password) ) return setError('Password is too weak.')

    setLoading(true)
    try {
      const attempt = await fetch('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ name , isOrg , password }),
        headers: {
          'Content-Type':'application/json'
        },
      })

      const contentType = attempt.headers.get('content-type')

      if ( !contentType || !contentType.includes('application/json')) {
        setLoading(false)
        setError('Unexpected server error. Try again later')
        return
      }

      const res = await attempt.json()
      if ( !attempt.ok ) setError( res?.error || 'Failed to signup.' )
      else finish = await signIn( 'credentials' , { name , password , redirect: false })

      setLoading(false)
      if ( finish?.error) setError( 'Failed to sign in automatically. Please sign in manually.' )
    } catch {
      setError( 'Sign up failure.' )
    }
  }

  return (
    <>
      <form className={style.form}>
        <h2 className="mb-5 text-[2em] font-bold logo-holder"> Sign <strong>up</strong></h2>
        <div className={style['user-type']}>
          <span onClick={()=> !loading && setIsOrg(true) } className={isOrg ? style.inverted : '' }> {OrgSvg('mr-2.5')} Org </span>
          <span onClick={()=> !loading && setIsOrg(false) } className={!isOrg ? style.inverted : '' }> {BadgeSvg('BIG mr-2.5')} Regular </span>
        </div>
        <Input value={name} name='name' classes={style.input} onChange={handleNameChange} placeholder="Username" />
        <div className={style.input}>
          <Input value={password} type={type} onChange={handlePasswordChange} placeholder="Password" />
          <PasswordTypeToggle type={type} setType={setType}/>
          <p className={style[response.type]}> { response.text } </p>
        </div>
        <div className={style.regular}>
          <p className={style.error}> { error } </p>
          <button disabled={loading} onClick={handleSignup}>
            <ViewenLogo animate={loading} loop={loading} className='min-w-[24px!important] min-h-[24px!important]' />
            { loading ? "Signing up" : "Sign up" }
            { loading && <Ellipses /> }
          </button>
        </div>
        <p><span> Or </span></p>
        <button disabled={loading} className="bg-(--green)" onClick={GoogleSignUp}> {GoogleG('', 'white')} <span> Sign up with </span> Google </button>
        <button disabled={loading} className="bg-(--black)" onClick={GithubSignUp}> {Githubsvg()} <span> Sign up with </span> Github </button>
        <button disabled={loading} className="bg-(--primary)" onClick={DiscordSignUp}> {DiscordSvg()} <span> Sign up with </span> Discord </button>
        <p className={style.alt}> Already with View-en? <Link href='/signin'> { LogInSvg() } Sign in </Link></p>
      </form>
    </>
  )
}

export default Signup
