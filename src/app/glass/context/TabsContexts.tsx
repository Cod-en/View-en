'use client'
import { EditorTab } from "../types"
import { useWorkSpace } from "./WorkSpaces"
import { createContext, useContext, useEffect, useState } from "react"
// This context tells the glass the tabs active and opened for a project and across the Glass workspace

interface Tab {
  tabs: EditorTab[]
  activeTab?: EditorTab
  closeTab: (id: string) => void
  openTab: (tab: EditorTab) => void
  markDirty: (id: string, dirty: boolean) => void
  reorderTabs: ( from: number, to: number ) => void
}

const Tabs = createContext< Tab | undefined >( undefined )

export const TabsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { activeWorkspace } = useWorkSpace()
  const [ activeId , setActiveId ] = useState< string | undefined >()
  const [ tabs , setTabs ] = useState< EditorTab[] >( activeWorkspace?.tabs || [] )
  const [ recentTabs , setRecentTabs ] = useState< string[] >( activeWorkspace?.recents || [] )

  function activateTab(id: string) {
    setActiveId(id)

    setRecentTabs((prev) => {
      const next = prev.filter((x) => x !== id)
      return [ id , ...next ]
    })
  }

  function openTab( tab: EditorTab ) {
    setTabs((prev) => {
      if ( prev.find((t) => t.id === tab.id)) return prev
      return [...prev, tab]
    })

    activateTab( tab.id )
  }

  function closeTab(id: string) {
    const tab = tabs.find( t => t.id === id )
    if ( tab?.pinned ) return
    setTabs( prev => prev.filter((t) => t.id !== id))
    setRecentTabs( prev => prev.filter((i) => i !== id ))

    if ( id === activeId ) setActiveId(() => {
      const next = recentTabs.find((x) => x !== id )
      return next
    })
  }

  function reorderTabs( from: number, to: number ) {
    setTabs((prev) => {
      const next = [ ...prev ];
      const [ moved ] = next.splice( from, 1 );
      next.splice( to, 0, moved );
      return next;
    });
  }

  function markDirty( id: string, dirty: boolean ) {
    setTabs((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isDirty: dirty } : t ))
    )
  }

  useEffect(()=>{
    setTabs( activeWorkspace?.tabs || [] )
  }, [ activeWorkspace ])

  const activeTab = tabs.find((t) => t.id === activeId)

  // if (!activeWorkspace) return <>{children}</>
  return (
    <Tabs.Provider value={{ tabs, activeTab, openTab, closeTab, markDirty , reorderTabs }}>
      {children}
    </Tabs.Provider>
  )
}

export const useTabs = () => {
  const context = useContext( Tabs )

  if ( !context ) throw new Error('useTabs must be used in a glass Tab Provider')

  return context
}