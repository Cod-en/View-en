"use client"
import Link from "next/link"
import { useState } from "react"
import main from "./../main.module.css"
import { useRouter } from "next/navigation"
import { useUser } from "@/context/UserProvider"
import { ViewenLogo } from "@/components/Header"
import { SearchBar } from "@/components/InputPack"
import { FilterSet } from "@/components/PageParts"
import { ArrowSvg, checkmarkSvg, DashboardSvg, Linksvg, renderAccess, renderSubscription, renderType, renderVisible, Rocketsvg } from "@/components/svgPack"

const Sights = () => {
  const { user } = useUser()
  const router = useRouter()
  const [ leaf , setLeaf ] = useState('')
  const [ access , setAccess ] = useState('')
  const [ ownerType , setOwnerType ] = useState('')
  const [ visibility , setVisibility ] = useState('')
  const [ subscriptions , setSubscriptions ] = useState('')

  const handleNew = () => router.push( user ? '/leafs/new' : '/signup' )

  const handleLeafSearch = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.value.replaceAll('  ', ' '); setLeaf( value )
  }

  return (
    <>
      <section className={main.hero}>
        <section>
          <h2 className="text-[2em] font-bold logo-holder"> View-en<strong> Leafs </strong> </h2>
          <p className="flex gap-5 text-[1.25em] text-(--secondary) items-center font-semibold"> {Rocketsvg()} Be inspired to build. </p>
          <p> Browse leafs registered on the view-en tree. </p>
          <div>
            <button onClick={handleNew}> Create new leaf </button>
            <Link href='/help/leaf'> Leaf guides {Linksvg('BIG')} </Link>
          </div>
        </section>
        <section className={main.effect}>
          <menu>
            <p className={main.first}> {ArrowSvg()} </p>
            <p className={main.base}> {DashboardSvg( '' , 'var(--bright)' , 'var(--taint)' )} </p>
            <p className={main.last}> <ViewenLogo className="min-w-[28px!important] min-h-[28px!important]" loop={true} /> </p>
          </menu>
          <p className="mt-2.5"> Cross-browser compatibility checks </p>
          <p className="text-[0.9em]"> {checkmarkSvg(`mr-1 ${main.checkmark}`)} deploy-tested leafs view-en. </p>
        </section>
      </section>

      <SearchBar value={ leaf } placeholder="Search for leafs" handleSearch={handleLeafSearch} />

      <section className={main.filters}>

        <FilterSet query={ownerType} fallback="Owner Type" setQuery={setOwnerType} renderedSvg={renderType} buttons={['ORG', 'REGULAR', 'VIEW-EN']} />

        <FilterSet query={visibility} fallback="Visibility" setQuery={setVisibility} renderedSvg={renderVisible} buttons={['Hidden', 'Active', 'Visible']} />

        <FilterSet query={access} fallback="Access" setQuery={setAccess} renderedSvg={renderAccess} buttons={['Key required', 'Open access', 'Allow-mirroring', 'No-mirroring']} />

        <FilterSet query={subscriptions} fallback="Subscriptions" setQuery={setSubscriptions} renderedSvg={renderSubscription} buttons={['BASIC', 'STANDARD', 'DEVELOPMENT', 'PRO', 'MAX']} />
      </section>
    </>
  );
}

export default Sights
