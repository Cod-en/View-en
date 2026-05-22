"use client"
import { EditorTab } from './types'
import glass from './glass.module.css'
import { useLayouts } from './context/LayoutContext'

export default function Glass() {
  const { directions } = useLayouts()

  const TabsRenderer = ({ tab }: { tab: EditorTab }) => {
    switch ( tab.type ) {
      case 'FILE':
        // return <CodeEditor fileId={tab.fileId!} />
      case 'DOC':
        // return <DocsPage />
      case 'IMG':
        // return <WelcomeScreen />
      case 'AUDIO':
        // return <WelcomeScreen />
      case 'VIDEO':
        // return <WelcomeScreen />
      case 'ACCOUNT':
        // return <WelcomeScreen />
      case 'SETTINGS':
        // return <WelcomeScreen />
      default:
        // return <WelcomeScreen />
    }
  }
  
  return (
    <div className={glass.layouts} style={{ flexDirection: directions.codearea }}>
    </div>
  )
}
