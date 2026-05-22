import glass from './../glass.module.css'
import { Childrenderer } from './GlassProps'
import { renderFooterSvg } from './svgRenderers'
import { useLayouts } from '../context/LayoutContext'
import { Bugsvg, DeleteSvg, GlobeSvg, HomeSvg, Leftsvg, NotificationSvg, ReshuffleSvg, Trianglesvg } from './svgPack'
import { classRemove, classToggle } from './functions'

const Footer = () => {
  const { displays , toggleBars , toggleDisplay } = useLayouts()
  const onClick = ()=> {}
  const openChats = [
    { text: 'Open Chats' , onClick: ()=> toggleDisplay('chats' , 'open' ) },
  ]

  const openAIs = [
    { text: 'Open Plug-in Panel' , onClick: ()=> toggleBars('AI Plugins') },
  ]

  const openAdaptors = [
    { text: 'Adaptor Guide' , onClick },
  ]

  const mobileAdaptors = [
    { text: 'On' , onClick },
    { text: 'Off' , onClick },
    { text: 'Default' , onClick },
  ]

  const AILists = [
    { text: 'Terminal' , onClick },
    { text: 'Editors' , onClick },
    { text: 'Sessions' , onClick },
  ]

  const states = [
    { span: 'Code Publisher' , svg: GlobeSvg() , onClick },
    { span: 'Issues & Suggestions' , svg: <>{Trianglesvg('p-0.5')} {Bugsvg()}</> , onClick }
  ]

  const openEnvironments = [
    { text: 'Open Environments Editor' , onClick },
  ]

  const listedEnvironments = [
    { text: 'Terminal' , onClick },
    { text: 'WorkSpace ( )' , onClick , children: [

    ]},
    { text: 'Co-editting Session' , onClick },
    { text: 'AI WorkSpace ' , onClick , children: [
      AILists,
      openChats,
      openAIs,
    ]},
    { text: 'Mobile Adaptor' , onClick , children: [
      mobileAdaptors,
      openAdaptors,
    ]},
  ]

  const NotificationRenderer = () => {
    return (
      <div className={`${glass.div} ${glass.notifications}`} style={{ left: 'auto' , right: '-3px' }}>
        <section className={glass.bar}>
          <span className='mr-auto px-1'> Notifications </span>
          <button> {DeleteSvg()} <span className={glass.div}> Delete notifications </span></button>
          <button> {ReshuffleSvg('rotate-90')} <span className={glass.div}>Expand notifications </span></button>
          <button onClick={()=> classRemove(`.${glass.notifications}`, glass.active)}>{Leftsvg('p-0.5 rotate-90')} <span className={glass.div}>Close notification panel</span></button>
        </section>
        <section className={glass.set}>
          No new notification
        </section>
      </div>
    )
  }
  
  if ( !displays.footer ) return <div className={glass.footer} style={{ height: 0 }}></div>

  return (
    <div className={glass.footer}>
      <div className={glass.states}>
				<Childrenderer getCordinate={false} renderSvg={renderFooterSvg} className={glass.div} child={{
					text: HomeSvg('-top-0.5'), children: [
						[{ text: <> {HomeSvg()} Environments </> }],
						[{ text: 'Current Tab' , svg: HomeSvg() }],
						listedEnvironments,
            openEnvironments,
					]
				}} />
        {
          states.map(( state , i: number ) => (
            <menu key={i}>
              <button onClick={state.onClick}> {state.svg} <span className={glass.div}> {state.span} </span></button>
            </menu>
        ))}

      </div>

      <div>
        <menu >
          <button onClick={()=> classToggle( `.${glass.notifications}`, glass.active )}> {NotificationSvg()}</button>
          <NotificationRenderer />
          <div className={glass.div} style={{ left: 'auto' , right: '-3px' }}> Notifications </div>
        </menu>
      </div>
    </div>
  )
}

export default Footer
