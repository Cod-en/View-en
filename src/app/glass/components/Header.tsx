import glass from './../glass.module.css'

import { classAdd } from './functions'
import { HeaderNavs } from './GlassProps'
import { useTabs } from '../context/TabsContexts'
import { useWorkSpace } from '../context/WorkSpaces'
import { useLayouts } from '../context/LayoutContext'
import { ViewenLogo, Leftsvg, Searchsvg, Sparksvg, Sunsvg, ArrowSvg, DashboardSvg, VoiceSvg } from './svgPack'

const Header = () => {
	const { activeTab } = useTabs()
	const { activeWorkspace } = useWorkSpace()
	const { displays , transition , toggleDisplay } = useLayouts()
	
	return (
		<section className={glass.header} style={ !displays.header ? { height: 0 , paddingBlock: 0 , overflow: 'hidden' , borderTop: 'none' } : {}}>
			<section className='w-full max-w-[20vw!important]'>
				<ViewenLogo loop viewBox='0 0 325 325' />
				{ displays.menuInHeader && displays.header ? <HeaderNavs /> : <></> }
			</section>

			<section className='w-full mx-auto justify-center'>
				<div className={glass.actions}>
					<button>{Leftsvg('p-0.5 rotate-180')} <span>Previous tab</span></button>
					<button>{Leftsvg('p-0.5')} <span>Next tab</span></button>
				</div>
				<div className={glass.search} style={{ transition: `${ transition }s` }} onClick={()=> classAdd( `.${glass.searchbar}`, glass.active )}>
					<button> Search { activeWorkspace?.title || 'workspace' } </button>
					<span className={glass.div}> Search { activeWorkspace?.title || 'workspace' } { activeTab?.title ? '-' : '' } { activeTab?.title || '' } - Glass x View-en </span>
					{Searchsvg()}
				</div>
				<div className={glass.actions}>
					<button onClick={()=> toggleDisplay('chats')}>{Sparksvg('p-0.25')} <span>Toggle AI ChatBox</span></button>
					<button>{VoiceSvg()} <span>Open Voice-Key Assistant </span></button>
				</div>
			</section>

			<section className='mx-auto justify-center'>
				<div className={glass.actions}>
					<button onClick={()=> toggleDisplay('terminal')}>{ArrowSvg()} <span>Toggle Terminal</span></button>
					<button className={glass.hide}>{Sunsvg()} <span>Themes</span></button>
					<button onClick={()=> toggleDisplay('layoutEditor')}>{DashboardSvg()} <span>Edit Layouts</span></button>
				</div>
			</section>
		</section>
	)
}

export default Header
