"use client"
import Link from "next/link"
import { useState } from "react"
import main from "./../main.module.css"
import { useRouter } from "next/navigation"
import { useUser } from "@/context/UserProvider"
import { FilterSet } from "@/components/PageParts"
import { SearchBar } from "@/components/InputPack"
import { DashboardSvg, GlobeSvg, Linksvg, LogInSvg, Menusvg, OrgSvg, PortfolioSvg, Prosvg, renderType, renderVisible, ReshuffleSvg } from "@/components/svgPack"

const Community = () => {
  const { user } = useUser()
  const router = useRouter()
  const [ name , setName ] = useState('')
  const [ ownerType , setOwnerType ] = useState('')
  const [ visibility , setVisibility ] = useState('')

  const handleNameSearch = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.value.replaceAll('  ', ' '); setName( value )
  }

  return (
    <>
      <section className={main.hero}>
        <section>
          <h2 className="text-[2em] font-bold logo-holder"> View-en<strong> Community </strong> </h2>
          <p className="flex gap-5 text-[1.25em] text-(--secondary) font-semibold"> {PortfolioSvg('mt-1 min-h-7 min-w-7')} Connect with others. Build together. </p>
          <p> View community members and build your view-en portfolio. </p>
          <div>
            <button onClick={()=> router.push('/help/terms')}> Terms of service {Linksvg('BIG')} </button>
            <Link href={ user ? '/dashbord' : '/signup'} > { user ? DashboardSvg() : LogInSvg() } { user ? 'Dashboard' : 'Sign up' } </Link>
          </div>
        </section>
        <section className={main.effect}>
          <menu>
            <p className={main.first}> {GlobeSvg()} </p>
            <p className={main.base}> {OrgSvg()} </p>
            <p className={main.last}> {Prosvg()} </p>
          </menu>
          <p className="mt-2.5"> Create an organization or project and add members </p>
          <p className="text-[0.9em]"> {ReshuffleSvg(`mr-1 ${main.checkmark}`)} Collaborate with other devs. </p>
        </section>
      </section>
      
      <SearchBar value={ name } placeholder="Search for viewer" handleSearch={handleNameSearch} />

      <section className={main.filters} style={{ justifyContent: 'flex-start' }}>
        <p className={main.search}>
          <span style={{ backgroundColor: 'var(--secondary)' }} onClick={()=>{ setVisibility(''); setOwnerType('') }}> { Menusvg('mr-2.5') } </span>
        </p>

        <FilterSet query={ownerType} fallback="Owner Type" setQuery={setOwnerType} renderedSvg={renderType} buttons={['ORG', 'REGULAR']} />

        <FilterSet query={visibility} fallback="Visibility" setQuery={setVisibility} renderedSvg={renderVisible} buttons={['Hidden', 'Active', 'Visible']} />
      </section>
    </>
  );
}

export default Community
