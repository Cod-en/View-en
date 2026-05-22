import { useRef } from 'react'
import { pick } from './functions'
import glass from './../glass.module.css'
import { useLayouts } from '../context/LayoutContext'

export default function ChatBar () {
	const chatbarRef = useRef<HTMLElement>( null )
	const { displays , directions , widths , resizing , setResizing , resizeComponent } = useLayouts()

	const chatbar = chatbarRef.current
	
	const removeBorders = () =>{
		if ( resizing || !chatbar ) return

		setResizing( false )
		chatbar.style.borderWidth = ''
		chatbar.style.borderLeftColor = ''
		chatbar.style.borderRightColor = ''
		pick(`.${glass.root}`).style.cursor = ''
	}

	const handleMouseOver = ( e: React.MouseEvent ) => {
		if ( !chatbar ) return
		const width = chatbar.offsetWidth
		const reverse = directions.main !== 'row'
		const x = chatbar.getBoundingClientRect().x

		const end = reverse ? x + width : x
		const targetWidth = reverse ? 'borderRightWidth' : 'borderLeftWidth'
		const targetBorder = reverse ? 'borderRightColor' : 'borderLeftColor'

		if ( Math.abs( e.clientX - end ) < 3 && !resizing ) {
			chatbar.style[targetWidth] = '3px'
			chatbar.style[targetBorder] = 'var(--active)'
			pick(`.${glass.root}`).style.cursor = 'e-resize'
		} else removeBorders()
	}

	const handleMouseDown = (e: React.MouseEvent ) => {
		if ( !chatbar ) return removeBorders()

		const w = window.innerWidth
		const width = chatbar.offsetWidth
		const reverse = directions.main !== 'row'
		const x = chatbar.getBoundingClientRect().x
		const max = w > 750 ? window.innerWidth * 4 / 10 : window.innerWidth * 75 /100
		const resizer = ( e: MouseEvent ) => {
			resizeComponent( e , reverse , chatbar , max , 250 , 'chats' , 'width' )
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
	
	return (
		<section ref={chatbarRef} className={glass.chatbar} style={{ width: displays.chats ? widths.chats : '0px' , borderColor: displays.chats ? 'var(--border)' : 'transparent' , boxShadow: displays.chats ? 'var(--board-box-shadow)' : '' }} onMouseOver={handleMouseOver} onMouseMove={handleMouseOver} onMouseDown={handleMouseDown} onMouseLeave={removeBorders}>
		</section>
	)
}
