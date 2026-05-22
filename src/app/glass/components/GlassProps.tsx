'use client'
import Footer from './Footer'
import Header from './Header'
import SideBar from './SideBar'
import ChatBar from './ChatBar'
import Terminal from './Terminal'
import SearchBar from './SearchBar'
import LayoutEditor from './LayoutEditor'
import glass from './../glass.module.css'

import { renderIcons } from './svgRenderers'
import { toggleNavs } from './GlassActionObjects'
import { Leftsvg, MenuShortSvg } from './svgPack'
import { Poppins, Outfit } from 'next/font/google'
import { useEffect, useRef, useState } from "react"
import { Add, classToggle, pick, pickAll, Remove } from "./functions"
import { ColumnTypes, RowTypes, useLayouts } from '../context/LayoutContext'

type Render = {
  deny?: boolean,
  child: NavTypes,
  className?: string,
  getCordinate?: boolean,
  svg?: React.ReactNode, renderSvg?: ( focus?: string ) => React.ReactNode
}

type NavTypes = {
  hide?: boolean
  display?: boolean
  className?: string
  disabled?: boolean
  svg?: React.ReactNode
  onClick?: ( ) => void
  children?: NavTypes[][]
  text: string | React.ReactNode
}

const navMenu = glass['nav-menu']
const defaultRender = () => <svg></svg>

export const Childrenderer = ({
    child,
    svg = <></>,
    deny = false,
    className = '',
    getCordinate = true,
    renderSvg = defaultRender
  }: Render ) => {

  const { directions } = useLayouts()
  const divRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLMenuElement>(null)

  const getCordinates = () => {
    let isNestedDiv = false
    if (!getCordinate) return
    const div = divRef.current
    const menu = menuRef.current
    if ( !div || !menu ) return
    const width = div.offsetWidth
    const height = div.offsetHeight
    const pageFlow = directions.parent
    const isColumn = pageFlow === 'column'
    
    const parentWidth = menu.offsetWidth
    const parentHeight = menu.offsetHeight
    const { innerWidth , innerHeight } = window
    const parent = menu.getBoundingClientRect()
    const endWidth = Math.floor(parent.x) + parentWidth
    const endHeight = Math.floor(parent.y) + parentHeight

    const outLeft = Math.floor(parent.x) - width < 50
    const outTop = Math.floor(parent.y) - height < 50
    const outRight = endWidth + width + 50 > innerWidth
    const outBottom = endHeight + height + 20 > innerHeight

    const maxHeight = !isColumn ? endHeight - 50 : innerHeight - 50 - endHeight

    div.style.top = `${endHeight}px`
    div.style.left = `${parent.x}px`
    div.style.maxHeight = `${maxHeight}px`
    if ([ ...pickAll(`.${navMenu} div div`)].some( check => check.contains(div))) {
      isNestedDiv = true
      div.style.top = `${parent.y}px`
      div.style.left = `${endWidth - 10}px`
    }
    if ( outRight ) {
      div.style.left = `${parent.x - width}px`
      if ( outLeft ) {
        div.style.top = `${endHeight}px`
        div.style.left = `${parent.x + 20}px`
      }
    }
    if ( outBottom ) {
      const renderedHeight = outTop ? maxHeight: height
      if ( !isColumn && isNestedDiv ) div.style.top = `${endHeight - renderedHeight - parentHeight}px`
      else div.style.top = `${endHeight - height}px`
    }
  }

  const addClass = () => {
    getCordinates()
    getCordinates()
    Add( divRef.current , glass.active )
  }

  useEffect(() => {
    if ( !getCordinate ) return

    getCordinates()
    
    window.addEventListener('resize', getCordinates )
    return () => window.removeEventListener('resize', getCordinates )
  }, [])

  return (
    <menu ref={menuRef} onMouseEnter={addClass} onMouseOver={addClass} onMouseLeave={()=> Remove( divRef.current , glass.active )} className={child.className}>
      <button onClick={ deny ? ()=> {} : child.onClick} className={child.className}>
        { !child.hide && renderSvg(String(child.text))}
        {	child.text}
        {	child.children?.length || child.display ? child.svg || svg : <></>}
      </button>
      {child.children?.length ? (
        <div ref={divRef} className={className}>
          {child.children.map((c, i) => (
            <section key={i}>
              {c.map((gc, x) => <Childrenderer getCordinate={getCordinate} renderSvg={renderSvg} svg={Leftsvg('ml-auto p-0.75')} key={x} child={gc} />)}
            </section>
          ))}
        </div>
      ) : <></>}
    </menu>
  )
}
export const HeaderNavs = () => {
  const onClick = () => {}
  const { toggleBars , toggleDisplay } = useLayouts()
  
  const fileOptions = [
    { text: 'New File', onClick },
    { text: 'New Test File', onClick },
    { text: 'New File sibling', onClick },
    { text: 'Rename File', onClick },
  ]
  
  const workspaceOptions = [
    { text: 'Open File', onClick },
    { text: 'New virtual workspace', onClick },
    { text: 'New workspace From projects', onClick },
    { text: 'New workspace From Folder', onClick },
    { text: 'Swap workspace', onClick },
  ]
  
  const addOptions = [
    { text: 'Save File', onClick },
    { text: 'Save all workspace Files', onClick },
    { text: 'Add Files to workspace', onClick }
  ]
  
  const preferenceOptions = [
    { text: 'Account', onClick },
    { text: 'Settings', onClick },
    { text: 'ShortCuts', onClick },
    { text: 'Short Codes', onClick },
    { text: 'Themes', onClick },
  ]
  
  const closeOptions = [
    { text: 'Close File', onClick },
    { text: 'Close all Files', onClick },
    { text: 'Close current workspace', onClick },
    { text: 'Close workspaces', onClick },
  ]
  
  const exitOptions = [{ text: 'Exit glass', onClick }]
  const revertOptions = [
    { text: 'Undo', onClick },
    { text: 'Redo', onClick },
    { text: 'Clear', onClick },
  ]
  
  const clipOptions = [
    { text: 'Cut', onClick },
    { text: 'Copy', onClick },
    { text: 'Paste', onClick },
    { text: 'Select all and copy', onClick },
  ]
  
  const searchOptions = [
    { text: 'Find in File', onClick },
    { text: 'Replace in File', onClick },
  ]
  
  const globalSearchOptions = [
    { text: 'Find in workspace', onClick },
    { text: 'Replace in workspace', onClick },
  ]
  
  const essentialHelps = [
    { text: 'Welcome', onClick },
    { text: 'Knowing Environment', onClick },
    { text: 'No-code tools', onClick },
    { text: 'Glass features', onClick },
    { text: 'Version summary', onClick },
    { text: 'Interactive testbox', onClick },
  ]
  
  const essentialDocs = [
    { text: 'Glass variations', onClick },
    { text: 'Setting live-sessions', onClick },
    { text: 'Code Sharing', onClick },
    { text: 'Glass AI hooks', onClick },
  ]

  const userHelps = [
    { text: 'Signing Accounts', onClick },
    { text: 'Keyboard ShortCuts', onClick },
    { text: 'Short Codes ( code cramps )', onClick },
    { text: 'Code-along tutorials', onClick },
  ]
  
  const generalHelps = [
    { text: 'About', onClick },
    { text: 'Get app', onClick },
    { text: 'Privacy Policy', onClick },
    { text: 'License', onClick },
  ]
  
  const endHelps = [
    { text: 'YouTube', onClick },
    { text: 'Discord', onClick },
    { text: 'X ( Twitter )', onClick },
  ]
  
  const connectHelps = [
    { text: 'Report Issue', onClick },
    { text: 'Developers', onClick },
  ]
  
  const terminalStarts = [
    { text: 'New terminal' , onClick },
    { text: 'Share terminal' , onClick },
    { text: 'Split terminal' , onClick },
  ]
  
  const terminalHelps = [
    { text: 'Virtual glass terminal' , onClick },
    { text: 'Machine glass terminal' , onClick },
    { text: 'Terminal tutorials' , onClick },
    { text: 'Terminal commands' , onClick },
  ]
  
  const terminalRecords = [
    { text: 'Run recent task' , onClick },
    { text: 'Clear terminal' , onClick },
    { text: 'Clear terminal records' , onClick },
    { text: 'Terminal environment' , onClick , children: [ terminalHelps ]},
  ]
  
  const terminalExit = [
    { text: 'Swap open terminals' , onClick },
    { text: 'Close terminal' , onClick },
    { text: 'Hide terminal' , onClick: ()=> toggleDisplay('terminal', 'close') },
  ]
  
  const openUsers = [
    { text: 'Profile' , onClick },
    { text: 'Projects' , onClick },
    { text: 'Settings' , onClick },
  ]
  
  const openPages = [
    { text: 'Help PageList' , onClick },
    { text: 'Testbox' , onClick },
  ]
  
  const openTools = [
    { text: 'Layouts' , onClick: ()=> toggleDisplay('layoutEditor') },
    { text: 'Previewer' , onClick },
    { text: 'AI Plug-ins' , onClick },
    { text: 'Templates' , onClick },
  ]
  
  const openSpaces = [
    { text: 'WorkSpaces' , onClick },
    { text: 'Timeline' , onClick },
    { text: 'Storage' , onClick },
  ]
  
  const openBars = [
    { text: 'File tree' , onClick: ()=> toggleBars('file tree' , 'open' ) },
    { text: 'Search panel' , onClick: ()=> toggleBars('search' , 'open' ) },
    { text: 'Co-editting panel' , onClick: ()=> toggleBars('co-editting' , 'open' ) },
    { text: 'Terminal' , onClick: ()=> toggleDisplay('terminal' , 'open' ) },
    { text: 'AI chatbox' , onClick: ()=> toggleDisplay('chats', 'open') },
  ]
  
  const navProps = [
    {
      text: 'File', onClick: toggleNavs, className: glass.first , children: [
        fileOptions,
        workspaceOptions,
        addOptions,
        [{ text: 'Prefrences', children: [preferenceOptions] }],
        closeOptions,
        exitOptions,
      ]
    },
    {
      text: 'Edit', onClick: toggleNavs, className: glass.first , children: [
        revertOptions,
        clipOptions,
        searchOptions,
        globalSearchOptions
      ]
    },
    {
      text: 'Help', onClick: toggleNavs, className: glass.first , children: [
        essentialHelps,
        essentialDocs,
        userHelps,
        generalHelps,
        [{ text: 'Socials', onClick, children: [endHelps]}],
        connectHelps,
      ]
    },{
      text: 'Open' , onClick: toggleNavs , className: glass.first , children: [
        openBars,
        openPages,
        openTools,
        openSpaces,
        openUsers,
      ]
    },
    {
      text: 'Terminal', onClick: toggleNavs, className: glass.first , children: [
        terminalStarts,
        terminalRecords,
        terminalExit,
      ]
    }
  ]

	const resetNavs = () => {
		const width = pick(`.${navMenu}`)?.offsetWidth || 50
		const splitBy = Math.max(0, Math.floor(width / 50) - 1 )

		if (!splitBy) return { visible: [], hidden: navProps }
		const visible = navProps.filter((_, i) => i < splitBy )
		const hidden = navProps.filter((_, i) => i >= splitBy )
		return { visible, hidden }
	}

	const [ visible, setVisible ] = useState<NavTypes[]>([])
	const [ hidden, setHidden ] = useState<NavTypes[]>(navProps)

	useEffect(() => {
		const reset = () => {
			const { visible: v, hidden: h } = resetNavs()
			setHidden(h)
			setVisible(v)
		}
		reset()
		window.addEventListener('resize', reset)
		return () => window.removeEventListener('resize', reset)
	}, [])

	return (
		<div className={navMenu}>
			{visible.length ? (
				visible.map((i, n) => <Childrenderer key={n} child={i} renderSvg={renderIcons} className={glass.first} />)
			) : <></> }
			{hidden.length ? (
				<menu onMouseEnter={()=> classToggle(`.${glass.visible}` , glass.active )} onMouseLeave={()=> classToggle(`.${glass.visible}` , glass.active )}>
					<button onClick={toggleNavs}>{MenuShortSvg()}</button>
					<div className={glass.visible}>
						{hidden.map((i, n) => <Childrenderer deny key={n} child={i} renderSvg={renderIcons} className={glass.first} svg={Leftsvg('ml-auto p-0.75')} />)}
					</div>
				</menu>
			) : <></>}
		</div>
	)
}

export const LayoutSection = ({
  style,
  children,
  direction,
  className = '',
}: {
  style?: Object,
  className?: string,
  children: React.ReactNode,
  direction: RowTypes | ColumnTypes,
}) => {
  const styles = style || {}
  const classes = `${className} ${glass.layouts} ${glass[direction]}`
  return (
    <div className={classes} style={{ flexDirection: direction , ...styles }}>
      {children}
    </div>
  )
}

const outfit = Outfit({
  subsets: ["latin"],
  weight: [ "100" , "300" , "400" , "600" , "700" , "900" ]
})

const poppins = Poppins({
  subsets: ["latin"],
  weight: [ "100" , "300" , "400" , "600" , "700" , "900" ]
});

export const GlassSections = ({ children }: { children: React.ReactNode }) => {
  const { directions , transition , fonts } = useLayouts()
  
  return (
    <LayoutSection
      style={{ transition: `${ transition }s` , fontSize: `${fonts.size}px`, fontFamily: fonts.family , fontWeight: fonts.weight }}
      className={`${outfit.className} ${poppins.className} ${glass.root} antialiased`}
      direction={directions.glass}>

      <LayoutSection className={glass.parent} direction={directions.parent}>
        <Header />
        <SearchBar />
        <LayoutEditor />

        <LayoutSection className={glass.holder} direction={directions.holder}>
          <SideBar />
          <LayoutSection className={glass.previewHolder} direction={directions.preview}>
            {/* <Previewer /> */}
            <LayoutSection className={glass.main} direction={directions.main}>
              <LayoutSection className={glass.page} direction={directions.page}>
                <LayoutSection className={glass.editors} direction={directions.editor}>
                  { children }
                </LayoutSection>
                <Terminal />
              </LayoutSection>
              <ChatBar />
            </LayoutSection>
          </LayoutSection>
        </LayoutSection>

      </LayoutSection>

      <Footer />
    </LayoutSection>
  );
}