import { useRef } from 'react'
import { pick } from './functions'
import glass from './../glass.module.css'
import { useLayouts } from '../context/LayoutContext'

export default function Terminal () {
	const terminalRef = useRef<HTMLElement>( null )
	const { displays , directions , widths , resizing , resizeComponent , setResizing } = useLayouts()

	const terminal = terminalRef.current
	
	const removeBorders = () =>{
		if ( resizing || !terminal ) return

		setResizing( false )
		terminal.style.borderWidth = ''
		terminal.style.borderTopColor = ''
		terminal.style.borderBottomColor = ''
		pick(`.${glass.root}`).style.cursor = ''
	}

	const handleMouseOver = ( e: React.MouseEvent ) => {
		if ( !terminal ) return
		const height = terminal.offsetHeight
		const reverse = directions.page !== 'column'
		const y = terminal.getBoundingClientRect().y

		const end = reverse ? y + height : y
		const targetHeight = reverse ? 'borderBottomWidth' : 'borderTopWidth'
		const targetBorder = reverse ? 'borderBottomColor' : 'borderTopColor'

		if ( Math.abs( e.clientY - end ) < 3 && !resizing ) {
			terminal.style[targetHeight] = '3px'
			terminal.style[targetBorder] = 'var(--active)'
			pick(`.${glass.root}`).style.cursor = 'n-resize'
		} else removeBorders()
	}

	const handleMouseDown = (e: React.MouseEvent ) => {
		if ( !terminal ) return removeBorders()

		const height = terminal.offsetHeight
		const max = window.innerHeight - 120
		const reverse = directions.page !== 'column'
		const y = terminal.getBoundingClientRect().y
		const resizer = ( e: MouseEvent ) => {
			resizeComponent( e , reverse , terminal , max , 150 , 'terminal' , 'height' )
		}
		const endResize = () => {
			removeBorders()
			window.removeEventListener( 'mousemove' , resizer )
			window.removeEventListener( 'mouseup' , endResize )
			window.removeEventListener( 'mouseleave' , endResize )
		}

		const end = reverse ? y + height : y
		if ( resizing ) return endResize()
		if ( Math.abs( e.clientY - end ) < 3 ) {
			setResizing(true)
			window.addEventListener( 'mousemove' , resizer )
			window.addEventListener( 'mouseup' , endResize )
			window.addEventListener( 'mouseleave' , endResize )
		} else removeBorders()
	}
	
	return (
		<section ref={terminalRef} className={glass.terminal} style={{ height: displays.terminal ? widths.terminal : '0px' , borderColor: displays.terminal ? 'var(--border)' : 'transparent' }} onMouseOver={handleMouseOver} onMouseMove={handleMouseOver} onMouseDown={handleMouseDown} onMouseLeave={removeBorders}>
		</section>
	)
}
