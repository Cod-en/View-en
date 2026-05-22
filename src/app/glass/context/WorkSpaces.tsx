'use client'
import { Projectsubscription } from "../../../../prisma/models";
import { Workspace } from "../types";
import { storage } from "../utils/storage";
import { useUser } from "@/context/UserProvider";
import { createContext, useContext, useEffect, useState } from "react"
// This context tells the glass the projects opened and actively working on.
// Unlike the projects context, this may be dependent or independent on user and works on the opened project

interface WorkSpace {
  workspaces: Workspace[];
  activeWorkspace?: Workspace;
  openWorkspace: (id: string) => void;
  closeWorkspace: (id: string) => void;
  setActiveWorkspace: (id: string) => void;
}

const WorkSpace = createContext< WorkSpace | undefined >( undefined )

export const WorkSpaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useUser()
  const storageKey = `glass:workspaces${user?.id || 'guest'}`
  const [ workspaces ,setWorkspaces ] = useState< Workspace[] >(()=> storage.get( storageKey ,[]))
  const [ activeId , setActiveId ] = useState< string | undefined >( workspaces[0]?.id )

  function openWorkspace( projectId: string ) {
    setWorkspaces((prev) => {
      const existing = prev.find((w) => w.projectId === projectId );
      if (existing) {
        setActiveId(existing.id);
        return prev;
      }

      const ws: Workspace = {
        tabs: [],
        projectId,
        recents: [],
        title: '',
        lastOpened: Date.now(),
        id: crypto.randomUUID(),
      };

      setActiveId(ws.id);
      return [ ws, ...prev ];
    });
  }

  function closeWorkspace(id: string) {
    setWorkspaces((prev) => prev.filter((w) => w.id !== id));
    if ( id === activeId ) setActiveId(undefined);
  }

  const setActiveWorkspace = (id: string) => setActiveId(id)

  const activeWorkspace = workspaces.find((w) => w.id === activeId)

  useEffect(()=>{
    storage.set( storageKey , workspaces )
  }, [ workspaces ])

  return (
    <WorkSpace.Provider value={{
        workspaces,
        openWorkspace,
        closeWorkspace,
        activeWorkspace,
        setActiveWorkspace,
      }}>
      {children}
    </WorkSpace.Provider>
  )
}

export const useWorkSpace = () => {
  const context = useContext( WorkSpace )

  if ( !context ) throw new Error('useWorkSpace must be used in a glass WorkSpace Provider')

  return context
}