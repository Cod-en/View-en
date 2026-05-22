import { pick } from './functions'
import glass from './../glass.module.css'
import { useUser } from '../context/UserContext'
import { useEffect, useRef, useState } from 'react'
import { useLayouts } from '../context/LayoutContext'
import { Childrenderer, HeaderNavs } from './GlassProps'
import { Leftsvg, Moresvg, OrgSvg, SettingSvg } from './svgPack'
import { renderPanelsSvg, renderSideNavProfileSvg, renderSideNavSettingSvg } from './svgRenderers'
import { guestProfile, openProfile, profileAuth, userProps, viewenProfile } from './GlassActionObjects'

export default function SideBar () {
	const { user } = useUser()
	const { widths , displays , currents , directions , resizing , setResizing , toggleBars , resizeComponent } = useLayouts()
	const sidePanels = [ 'File tree' , 'Search' , 'AI Plugins' , 'Co-editting' , 'Publish Codes' , 'Leafs' , 'TimeLines' ]

	const sidebarRef = useRef<HTMLElement>( null )
	const mainbarRef = useRef<HTMLDivElement>( null )
	const [ hidden , setHidden ] = useState<string[]>([])
	const [ visible , setVisible ] = useState( sidePanels )
	
	const showBar = displays.bar
	const sidebar = sidebarRef.current
	const mainbar = mainbarRef.current
	const projectProps = [
		[{ text: 'Guest' , svg: Leftsvg('p-1 ml-auto') , children: [ guestProfile( user ) ]}],
		profileAuth,
		openProfile,
		viewenProfile,
	]

	const removeBorders = () =>{
		if ( resizing || !mainbar || !sidebar ) return
		
		setResizing( false )
		mainbar.style.borderWidth = ''
		sidebar.style.borderWidth = ''
		mainbar.style.borderLeftColor = ''
		sidebar.style.borderLeftColor = ''
		mainbar.style.borderRightColor = ''
		sidebar.style.borderRightColor = ''
		pick(`.${glass.root}`).style.cursor = ''
	}

	const handleMouseOver = ( e: React.MouseEvent ) => {
		if ( !mainbar || !sidebar ) return
		const width = mainbar.offsetWidth
		const reverse = directions.holder === 'row'
		const x = mainbar.getBoundingClientRect().x

		const end = reverse ? x + width : x
		const targetWidth = reverse ? 'borderRightWidth' : 'borderLeftWidth'
		const targetBorder = reverse ? 'borderRightColor' : 'borderLeftColor'

		if ( Math.abs( e.clientX - end ) < 3 ) {
			mainbar.style[targetBorder] = 'var(--active)'
			sidebar.style[targetBorder] = 'var(--active)'
			pick(`.${glass.root}`).style.cursor = 'e-resize'
			if ( window.innerWidth < 750 ) mainbar.style[targetWidth] = '3px'
			if ( window.innerWidth >= 750 ) sidebar.style[targetWidth] = '3px'
		} else removeBorders()
	}

	const handleMouseDown = (e: React.MouseEvent ) => {
		if ( !mainbar || !sidebar ) return removeBorders()

		const w = window.innerWidth
		const width = mainbar.offsetWidth
		const reverse = directions.holder === 'row'
		const x = mainbar.getBoundingClientRect().x
		const max = w > 750 ? window.innerWidth * 4 / 10 : window.innerWidth * 75 /100
		const resizer = ( e: MouseEvent ) => {
			resizeComponent( e , reverse , mainbar , max , 250 , 'bar' , 'width' )
		}
		const endResize = () => {
			removeBorders()
			window.removeEventListener( 'mousemove' , resizer )
			window.removeEventListener( 'mouseup' , endResize )
			window.removeEventListener( 'mouseleave' , endResize )
		}

		const end = reverse ? x + width : x
		if ( resizing ) return endResize()
		if ( Math.abs( e.clientX - end ) < 3 ) {
			setResizing(true)
			window.addEventListener( 'mousemove' , resizer )
			window.addEventListener( 'mouseup' , endResize )
			window.addEventListener( 'mouseleave' , endResize )
		} else removeBorders()
	}

	useEffect(()=>{
		const resize = () => {
			const height = pick(`.${glass.nav}`)?.offsetHeight
			if ( !height ) return

			const available = Math.floor( height / 45 ) - 3 // - 3 due to the  more, settings and profile buttons
			const minus = Math.ceil( available * 10 / 45 )
			setHidden( sidePanels.filter(( bar , i ) => i > available - minus ))
			setVisible( sidePanels.filter(( bar , i ) => i <= available - minus ))
		}

		resize()
		window.addEventListener('resize', resize )
		return () => window.removeEventListener('resize', resize )
	}, [ ])

	return (
		<section ref={sidebarRef} className={glass.sidebar} style={{ flexDirection: directions.holder }} onMouseOver={handleMouseOver} onMouseMove={handleMouseOver} onMouseDown={handleMouseDown} onMouseLeave={removeBorders}>
			<section className={glass.nav} style={{ borderColor: showBar ? 'var(--border)' : 'transparent' }}>
				{ !displays.menuInHeader || !displays.header ? <HeaderNavs /> : <></> }
				{
					visible.map(( bar: string , i: number ) => (
						<menu key={i}>  <button onClick={()=> toggleBars(bar)}> {renderPanelsSvg(bar)} </button> <span className={glass.div}> {bar} </span></menu>
					))
				}
				{ hidden.length ?
					<menu>
						<button> {Moresvg()} </button>
						<div className={glass.div}>
							{	hidden.map(( bar: string , i: number ) => <menu key={i}> <button onClick={()=> toggleBars(bar)}> {renderPanelsSvg(bar)} {bar} </button> </menu>
							)}
						</div>
					</menu>
					: <></>
				}

				<Childrenderer getCordinate={false} renderSvg={renderSideNavProfileSvg} className={glass.div} child={{
					text: OrgSvg(), className: 'mt-auto' , children: projectProps
				}} />

				<Childrenderer getCordinate={false} renderSvg={renderSideNavSettingSvg} className={glass.div} child={{
					text: SettingSvg(), hide: true , children: userProps
				}} />
			</section>

			<div ref={mainbarRef} className={glass.mainbar} style={{ width: showBar ? widths.bar : '0px' , borderColor: showBar ? 'var(--border)' : 'transparent' }}>
			</div>
		</section>
	)
}