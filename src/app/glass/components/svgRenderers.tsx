import { Xsvg, Youtubesvg } from '@/components/svgPack'
import { AppSvg, ArrowSvg, BadgeSvg, BulbSvg, FileSvg, FlagSvg, GlobeSvg, Linksvg, Sunsvg, DiskSvg, Searchsvg, ShieldSvg, ViewenLogo, Devsvg, MenuShortSvg, Packssvg, LogInSvg, Padlocksvg, Sparksvg, Helpsvg, BigBookSvg, DashboardSvg, dblRightArrowsvg, DiscordSvg, HistorySvg, HomeSvg, OrgSvg, PlaySvg, PlugSvg, SettingSvg, SideBarSvg, Trianglesvg } from './svgPack'


export const renderFooterSvg = ( focus?: string ) => {
  let svg = <></>
  if ( focus?.includes('Open')) svg = Linksvg()
  if ( focus?.includes('Chat')) svg = Sparksvg()
  return svg
}

export const renderSideNavProfileSvg = ( focus?: string ) => {
  let svg = <></>
  if ( focus?.includes('AI')) svg = ArrowSvg()
  if ( focus?.includes('user')) svg = ShieldSvg()
  if ( focus?.includes('Mobilize')) svg = Packssvg()
  if ( focus?.includes('Sign')) svg = LogInSvg('-left-1')
  if ( focus?.includes('devices')) svg = Padlocksvg('p-px')
  if ( focus?.includes('Project')) svg = <ViewenLogo animate={false} className='stale stroke-[currentColor] min-w-[20px!important]'/>
  return svg
}

export const renderSideNavSettingSvg = ( focus?: string ) => {
  let svg = <svg></svg>
  if ( focus?.includes('Codes')) svg = Devsvg()
  if ( focus?.includes('Themes')) svg = Sunsvg()
  if ( focus?.includes('Report')) svg = FlagSvg()
  if ( focus?.includes('Cuts')) svg = MenuShortSvg()
  if ( focus?.includes('Testbox')) svg = AppSvg('p-px')
  if ( focus?.includes('Open Setting')) svg = Linksvg('p-px')
  if ( focus?.includes('Storage')) svg = DiskSvg('stroke-[2] stroke-[currentColor] fill-[none!important]')
  return svg
}

export const renderPanelsSvg = ( focus: string ) => {
  let svg = BulbSvg()
  if ( focus.includes('File')) svg = FileSvg()
  if ( focus.includes('Search')) svg = Searchsvg()
  if ( focus.includes('Publish')) svg = GlobeSvg()
  if ( focus.includes('editting')) svg = PlugSvg()
  if ( focus.includes('TimeLine')) svg = BadgeSvg()
  if ( focus.includes('Leafs')) svg = <ViewenLogo animate={false} className='stale stroke-[currentColor] min-h-[20px!important]  min-w-[20px!important]' />
  return svg
}


export const renderIcons = ( focus?: string ) => {
  let svg = <svg></svg>
  if ( focus?.includes('Dev')) svg = Devsvg()
  if ( focus?.includes('AI')) svg = Sparksvg()
  if ( focus?.includes('Theme')) svg = Sunsvg()
  if ( focus?.includes('Codes')) svg = Devsvg()
  if ( focus?.includes('tools')) svg = BulbSvg()
  if ( focus?.includes('About')) svg = Helpsvg()
  if ( focus?.includes('testbox')) svg = AppSvg()
  if ( focus?.includes('Profile')) svg = OrgSvg()
  if ( focus?.includes('Report')) svg = FlagSvg()
  if ( focus?.includes('Storage')) svg = DiskSvg()
  if ( focus?.includes('Sharing')) svg = PlugSvg()
  if ( focus?.includes('License')) svg = BadgeSvg()
  if ( focus?.includes('Plug-ins')) svg = PlugSvg()
  if ( focus?.includes('Account')) svg = LogInSvg()
  if ( focus?.includes('Search')) svg = Searchsvg()
  if ( focus?.includes('File tree')) svg = FileSvg()
  if ( focus?.includes('tutorials')) svg = PlaySvg()
  if ( focus?.includes('features')) svg = ArrowSvg()
  if ( focus?.includes('Setting')) svg = SettingSvg()
  if ( focus?.includes('Timeline')) svg = HistorySvg()
  if ( focus?.includes('Environment')) svg = HomeSvg()
  if ( focus?.includes('Co-editting')) svg = PlugSvg()
  if ( focus?.includes('Template')) svg = DashboardSvg()
  if ( focus?.includes('Policy')) svg = BigBookSvg('p-px')
  if ( focus?.includes('Version')) svg = Trianglesvg('p-px')
  if ( focus?.includes('Layout')) svg = DashboardSvg('min-w-3.5')
  if ( focus?.includes('Cuts')) svg = dblRightArrowsvg('rotate-180')
  if ( focus?.includes('Project')) svg = <ViewenLogo animate={false} className='stale stroke-[currentColor] min-w-[18px!important]'/>

  if ( focus?.includes('Twitter')) svg = Xsvg()
  if ( focus?.includes('Discord')) svg = DiscordSvg()
  if ( focus?.includes('YouTube')) svg = Youtubesvg()
  return svg
}
