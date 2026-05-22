import glass from './../glass.module.css'
import { useLayouts } from '../context/LayoutContext'
import { AppSvg, ArrowSvg, BulbSvg, checkmarkSvg, Linksvg, DashboardSvg , SideBarSvg , FilterSvg, ReshuffleSvg } from './svgPack'

const LayoutEditor = () => {
  const { displays , directions , toggleDisplay , changeDirectionX , changeDirectionY , restoreDisplays } = useLayouts()
  const isChatLeft = directions.main !== 'row'
  const isBarLeft = directions.holder === 'row'
  const isFooterTop = directions.glass !== 'column'
  const isHeaderTop = directions.parent === 'column'
  const isTerminalTop = directions.page !== 'column'

  const svg = ( condition: boolean ) => {
    if ( condition ) return checkmarkSvg()
    return <svg></svg>
  }

  return (
    <div className={`${glass.div} ${glass['layout-editor']} ${ displays.layoutEditor ? glass.active : '' }`}>
      <section>
        <menu> <button> {<svg></svg>} Full Screen Mode </button></menu>
        <menu> <button> {<svg></svg>} Focused Mode </button></menu>
        <menu> <button> {<svg></svg>} Floating Previewer</button></menu>
      </section>
      <section>
        <h2> {SideBarSvg('p-px rotate-90')} Header Position</h2>
        <menu> <button onClick={()=> changeDirectionY('parent', 'bottom')}> {svg(isHeaderTop)} Top</button></menu>
        <menu> <button onClick={()=> changeDirectionY('parent', 'top')}> {svg(!isHeaderTop)} Bottom</button></menu>
      </section>
      <section>
        <h2> {SideBarSvg('p-px -rotate-90')} Footer Position</h2>
        <menu> <button onClick={()=> changeDirectionY('glass', 'top')}> {svg(isFooterTop)} Top</button></menu>
        <menu> <button onClick={()=> changeDirectionY('glass', 'bottom')}> {svg(!isFooterTop)} Bottom</button></menu>
      </section>
      <section>
        <h2> {ReshuffleSvg()} Side Panel position </h2>
        <menu> <button onClick={()=> changeDirectionX('holder', 'left')}> {svg(isBarLeft)} Left</button></menu>
        <menu> <button onClick={()=> changeDirectionX('holder', 'right')}> {svg(!isBarLeft)} Right</button></menu>
      </section>
      <section>
        <h2> {BulbSvg()} Chatbox Position </h2>
        <menu> <button onClick={()=> changeDirectionX('main', 'right')}> {svg(isChatLeft)} Left</button></menu>
        <menu> <button onClick={()=> changeDirectionX('main', 'left')}> {svg(!isChatLeft)} Right</button></menu>
      </section>
      <section>
        <h2> {ArrowSvg()} Status Panel Position</h2>
        <menu> <button onClick={()=> changeDirectionY('page', 'top')}> {svg(isTerminalTop)} Top</button></menu>
        <menu> <button onClick={()=> changeDirectionY('page', 'bottom')}> {svg(!isTerminalTop)} Bottom</button></menu>
      </section>
      <section>
        <h2> {AppSvg()} Displays</h2>
        <menu> <button onClick={()=> toggleDisplay('header')} className='pl-[35px!important]'>Header {displays.header && checkmarkSvg(glass.check)} </button></menu>
        <menu> <button onClick={()=> toggleDisplay('footer')} className='pl-[35px!important]'>Footer {displays.footer && checkmarkSvg(glass.check)} </button></menu>
        <menu> <button onClick={()=> toggleDisplay('bar')} className='pl-[35px!important]'>Side Panel {displays.bar && checkmarkSvg(glass.check)} </button></menu>
        <menu> <button onClick={()=> toggleDisplay('terminal')} className='pl-[35px!important]'>Status Panel {displays.terminal && checkmarkSvg(glass.check)} </button></menu>
        <menu> <button onClick={()=> toggleDisplay('chats')} className='pl-[35px!important]'>Chat Box {displays.chats && checkmarkSvg(glass.check)} </button></menu>
        <menu> <button onClick={()=> toggleDisplay('menuInHeader')} className='pl-[35px!important]'>Menu In Side Panel {(!displays.menuInHeader || !displays.header ) && checkmarkSvg(glass.check)} </button></menu>
      </section>
      <section>
        <menu> <button onClick={restoreDisplays}>{FilterSvg()} Restore Defaults </button></menu>
      </section>
      <section>
        <menu> <button onClick={()=> toggleDisplay('layoutEditor', 'close' )}>{DashboardSvg()} Close Layout Editor</button></menu>
        <menu> <button>{Linksvg('p-px')} Open In Settings</button></menu>
      </section>
    </div>
  )
}

export default LayoutEditor
