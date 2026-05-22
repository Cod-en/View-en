'use client'
import { createContext, SetStateAction, useContext, useEffect, useState } from "react"
// This context manages Ui states interactions like auto clicks and toggles

export type States = 'open' | 'close'
export type RowTypes = 'row' | 'row-reverse'
export type ColumnTypes = 'column' | 'column-reverse'
export type widthKids = 'bar' | 'chats' | 'terminal'
export type XDirections = 'main' | 'editor' | 'holder' | 'preview'
export type YDirections = 'page' | 'glass' | 'editor' | 'parent' | 'codearea'
export type displayKids = 'bar' | 'chats' | 'header' | 'footer' | 'terminal' | 'menuInHeader' | 'layoutEditor' 

export type LayoutDirections = {
  main: RowTypes,
  holder: RowTypes,
  preview: RowTypes,
  page: ColumnTypes,
  glass: ColumnTypes
  parent: ColumnTypes,
  codearea: ColumnTypes,
  editor: RowTypes | ColumnTypes,
}

export type LayoutDisplays = {
  bar: boolean,
  chats: boolean,
  header: boolean,
  footer: boolean,
  terminal: boolean,
  menuInHeader: boolean,
  layoutEditor: boolean,
}

export type LayoutFonts = {
  size: number,
  weight: number,
  family: string,
}

export type LayoutWidths = {
  bar: number,
  chats: number,
  terminal: number,
}

export type LayoutStates = {
  nav: string,
  adaptor: string,
}

interface Layout {
  resizing: boolean
  transition: number
  fonts: LayoutFonts
  widths: LayoutWidths
  currents: LayoutStates
  displays: LayoutDisplays
  directions: LayoutDirections

  restoreDisplays: () => void
  toggleBars: ( state?: string , act?: States ) => void
  setResizing: React.Dispatch<SetStateAction<boolean>>
  setTransition: React.Dispatch<SetStateAction<number>>
  setDisplays: React.Dispatch<SetStateAction<LayoutDisplays>>
  toggleDisplay: ( focus: displayKids , state?: States ) => void

  changeDirectionY: ( section: YDirections , state?: 'top' | 'bottom' ) => void
  changeDirectionX: ( section: XDirections , state?: 'left' | 'right' ) => void
  resizeComponent: ( e: MouseEvent , reverse: boolean , div: HTMLElement , max: number , min: number , resizeProp: 'bar' | 'chats' | 'terminal' , focus?: 'height' | 'width' ) => void
}

const Layouts = createContext< Layout | undefined >( undefined )

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // flows determining layouting
  const [ directions , setDirections ] = useState<LayoutDirections>({
    main: 'row',
    editor: 'row',
    holder: 'row',
    preview: 'row',
    page: 'column',
    glass: 'column',
    parent: 'column',
    codearea: 'column',
  })

  // page-components displays manager
  const [ displays , setDisplays ] = useState<LayoutDisplays>({
    bar: true,
    chats: true,
    header: true,
    footer: true,
    terminal: true,
    menuInHeader: true,
    layoutEditor: false,
  })

  const [ fonts , setFonts ] = useState< LayoutFonts >({
    size: 12,
    weight: 600,
    family: 'Poppins',
  })

  const [ widths , setWidths ] = useState<LayoutWidths>({
    bar: 0,
    chats: 0,
    terminal: 0
  })

  const [ currents , setCurrent ] = useState<LayoutStates>({
    nav: 'file tree',
    adaptor: 'default',
  })
  
	const [ resizing , setResizing ] = useState(false)
  const [ transition , setTransition ] = useState(0.3)

  const changeWidths = ( prop: widthKids , value: number ) => {
    setWidths( prev => { return {
      ...prev,
      [prop]: value
    }})
  }

  const toggleDisplay = ( focus: displayKids , state?: States ) => {
    const act = state === 'open' ? true : false
    setDisplays( prev => { return { ...prev , [focus]: state ? act : !prev[focus] }})
  }

  const toggleBars = ( bar?: string , act?: States ) => {
    const next = bar ? bar.toLocaleLowerCase() : currents.nav
    if ( !bar ) return toggleDisplay( 'bar' , displays.bar ? 'close' : 'open' )

    if ( act === 'open' || !displays.bar ) toggleDisplay( 'bar' , 'open' )
    else if ( currents.nav === next ) toggleDisplay( 'bar' , 'close' )
    setCurrent( prev => { return { ...prev , nav: next }})
  }

  const changeDirectionX = ( section: XDirections , position?: 'left' | 'right' ) => {
    const factor = position ? position : directions[section] !== 'row' ? 'left' : 'right'
    const direction = factor === 'left' ? 'row' : 'row-reverse'
    setDirections( prev => { return {
      ...prev,
      [section]: direction
    }})
  }

  const changeDirectionY = ( section: YDirections , position?: 'top' | 'bottom' ) => {
    const factor = position ? position : directions[section] === 'column' ? 'top' : 'bottom'
    const direction = factor !== 'top' ? 'column' : 'column-reverse'
    setDirections( prev => { return {
      ...prev,
      [section]: direction
    }})
  }

  const resizeComponent = ( e: MouseEvent , reverse: boolean , div: HTMLElement , max: number , min: number , resizeProp: widthKids , focus?: 'height' | 'width' ) => {
    let allowance: number = 0
    const current = displays[resizeProp]

    if ( !e || !div ) return
    const { clientX , clientY } = e
    const position = div.getBoundingClientRect()

    if ( focus === 'height' ) {
      if ( reverse ) allowance = clientY - position.y
      else allowance = position.y + div.offsetHeight - clientY
    } else {
      if ( reverse ) allowance = clientX - position.x
      else allowance = position.x + div.offsetWidth - clientX
    }

    // if resize widths is less than allowed
    if ( allowance < min ) {
      const firstCase = !current && allowance > min / 2
      const secondCase = current && allowance < min / 2
      if ( firstCase || secondCase ) {
        changeWidths( resizeProp , min )
        toggleDisplay( resizeProp , current ? 'close' : 'open' )
      } return
    }
    const final = Math.min( Math.max( min , allowance ) , max )
    changeWidths( resizeProp , final )
  }

  useEffect(()=>{
    if ( window.innerWidth < 600 ) toggleDisplay('bar' , 'close' )
    if ( window.innerWidth < 600 ) toggleDisplay('chats' , 'close' )

    setWidths({
      terminal: Math.min( 200 , Math.floor( window.innerHeight / 4 )),
      bar: Math.min( 275 , Math.max( 250 , Math.ceil( window.innerWidth * 10 / 3 ))),
      chats: Math.min( 275 , Math.max( 250 , Math.ceil( window.innerWidth * 10 / 2.5 )))
    })
  }, [ ])

  const restoreDisplays = () => {
    const showBars = window.innerWidth >= 600

    setWidths({
      terminal: Math.min( 200 , Math.floor( window.innerHeight / 4 )),
      bar: Math.min( 275 , Math.max( 250 , Math.ceil( window.innerWidth * 10 / 3 ))),
      chats: Math.min( 275 , Math.max( 250 , Math.ceil( window.innerWidth * 10 / 2.5 )))
    })

    setDisplays({ bar: showBars , chats: showBars , header: true , footer: true , terminal: true , menuInHeader: true , layoutEditor: false })

    setDirections({ main: 'row' , editor: 'row' , holder: 'row' , preview: 'row' , page: 'column' , glass: 'column' , parent: 'column' , codearea: 'column' })
  }

  return (
    <Layouts.Provider value={{ directions , displays , currents , widths , fonts , resizing , transition , setDisplays , toggleBars , toggleDisplay , setResizing , setTransition , changeDirectionX , changeDirectionY , resizeComponent , restoreDisplays }}>
      {children}
    </Layouts.Provider>
  )
}

export const useLayouts = () => {
  const context = useContext( Layouts )

  if ( !context ) throw new Error('useLayouts must be used in a glass Layout Provider')

  return context
}