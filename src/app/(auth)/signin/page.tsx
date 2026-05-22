"use client"
import Link from "next/link"
import { useState } from "react"
import style from './../auth.module.css'
import { signIn } from "next-auth/react"
import { ViewenLogo } from "@/components/Header"
import { Ellipses } from "@/components/LoadingBar"
import { Input , PasswordInput } from "@/components/InputPack"
import { GoogleG , Githubsvg , DiscordSvg, loaderCircleSvg, LogInSvg } from "@/components/svgPack"

const Signin = () => {
  const [ name, setName ] = useState('')
  const [ error , setError ] = useState('')
  const [ password, setPassword ] = useState('')
  const [ loading, setLoading ] = useState(false)

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement >) => {
    if (loading) return
    const { value } = e.target
    setName( value.replaceAll('  ', ' '))
  }

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement >) => {
    if (loading) return
    const { value } = e.target
    setPassword( value.trim())
  }
  
  const GoogleSignIn = async ( e: React.FormEvent ) => {
    setLoading(true)
    e.preventDefault()
    document.cookie = `login=true; path=/; max-age=300`;
    const res = await signIn('google', { redirect: false })
    if (res?.error) setError(res.error)
    setLoading(false)
  }

  const GithubSignIn = async ( e: React.FormEvent ) => {
    setLoading(true)
    e.preventDefault()
    document.cookie = `login=true; path=/; max-age=300`;
    const res = await signIn('github', { redirect: false })
    if (res?.error) setError(res.error)
    setLoading(false)
  }

  const DiscordSignIn = async ( e: React.FormEvent ) => {
    setLoading(true)
    e.preventDefault()
    document.cookie = `login=true; path=/; max-age=300`;
    const res = await signIn('discord', { redirect: false })
    if (res?.error) setError(res.error)
    setLoading(false)
  }

  const handleLogin = async (e: React.FormEvent) => {
    setError('')
    e.preventDefault()
    if (!name) return setError('Please enter username for recovery.')
    if (!password) return setError('Please fill in user passkey field.')

    setLoading(true)
    const res = await signIn('credentials', {
      name,
      password,
      redirect: false
    })

    if (res?.error) setError(res.error)
    setLoading(false)
  }

  return (
    <>
      <form className={style.form}>
        <h2 className="mb-5 text-[2em] font-bold logo-holder"> Sign <strong>in</strong></h2>
        <div className={style.input}>
          <Input value={name} name='name' onChange={handleNameChange} placeholder="Viewer name" />
        </div>
        <PasswordInput value={password} classes={style.input} placeholder="Password" onChange={handlePasswordChange}/>
        <div className={style.regular}>
          <p className={style.error}> { error } </p>
          <p className="flex gap-2.5 justify-between">
            <Link href='/recover'> Forgot password? </Link>
            <button disabled={loading} onClick={handleLogin}>
              { loading ? loaderCircleSvg() : LogInSvg() }
              { loading ? "Signing in" : "Sign in" }
              { loading && <Ellipses /> }
            </button>
          </p>
        </div>
        <p><span> Or </span></p>
        <button disabled={loading} className="bg-(--green)" onClick={GoogleSignIn}> {GoogleG('', 'white')} <span> Sign in with </span> Google </button>
        <button disabled={loading} className="bg-(--black)" onClick={GithubSignIn}> {Githubsvg()} <span> Sign in with </span> Github </button>
        <button disabled={loading} className="bg-(--primary)" onClick={DiscordSignIn}> {DiscordSvg()} <span> Sign in with </span> Discord </button>
        <p className={style.alt}>New to View-en? <Link href='/signup'> <ViewenLogo className='min-w-[24px!important] min-h-[24px!important]' /> Sign up </Link></p>
      </form>
    </>
  )
}

export default Signin
