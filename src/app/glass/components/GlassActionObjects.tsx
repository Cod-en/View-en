import glass from './../glass.module.css'

import { User } from '../types'
import { classToggle } from './functions'
import { Bugsvg, GlobeSvg, Trianglesvg , Leftsvg, Linksvg } from './svgPack'

const navMenu = glass['nav-menu']

const onClick = () => {}
// side-nav props
const themeOptions = [
  { text: 'Browse themes' , hide: true , onClick },
  { text: 'Restore Default' , hide: true , onClick },
]

const preferenceSettings = [
  { text: 'Keyboard ShortCuts' , onClick },
  { text: 'ShortCodes' , onClick },
  { text: 'Themes' , svg: Leftsvg('p-1 ml-auto') , children: [ themeOptions ]},
  { text: 'Manage Storage' , onClick },
  { text: 'Open Interactive Testbox' , onClick },
]

const versionSettings = [
  { text: 'Version Summary' , onClick },
  { text: 'Configure Settings in json' , onClick },
]

const reportSettings = [
  { text: 'Report Issue' , onClick },
]

const commandSettings = [
  { text: 'Commands' , onClick },
]

const openSettings = [
  { text: 'Open Settings In Editor' , onClick },
]

export const profileAuth = [
  { text: 'Manage user information' , onClick },
  { text: 'Sync Projects Informations' , onClick },
  { text: 'Manage AI Model Prefernces' , onClick },
]

export const guestProfile = ( user: User | null ) => {
  return [
    { text: 'Manage trusted devices' , onClick },
    { text: 'Mobilize glass co-editting' , onClick },
    { text: `Sign ${ !user ? 'in' : 'out' }` , onClick },
  ]
}

export const openProfile = [
  { text: 'Open Accounts in Editor' , onClick },
]

export const viewenProfile = [
  { text: 'Visit View-en' , display: true , svg: Linksvg('p-0.5 ml-auto') , onClick },
]


export const toggleNavs = (e?: React.MouseEvent ) => classToggle(`.${navMenu}`, glass.active)

export const userProps = [
  commandSettings,
  preferenceSettings,
  versionSettings,
  reportSettings,
  openSettings,
]


// footer props