"use client"
import { EditorSession } from "../types"
import { createContext, useContext, useRef } from "react"

type EditorSessionContextValue = {
  undo: (fileId: string) => string | undefined
  redo: (fileId: string) => string | undefined
  getSession: (fileId: string) => EditorSession
  pushChange: (fileId: string, content: string) => void
}

const EditorSessionContext =
  createContext<EditorSessionContextValue | null>(null)

export function EditorSessionProvider({ children }: { children: React.ReactNode }) {
  const sessions = useRef<Map<string, EditorSession>>(new Map())

  function getSession(fileId: string): EditorSession {
    if (!sessions.current.has(fileId)) {
      sessions.current.set(fileId, {
        fileId,
        history: [],
        pointer: -1,
      })
    }
    return sessions.current.get(fileId)!
  }

  function pushChange(fileId: string, content: string) {
    const session = getSession(fileId)

    // drop redo stack
    session.history = session.history.slice(0, session.pointer + 1)

    session.history.push({ content, ts: Date.now() })
    session.pointer++
  }

  function undo(fileId: string) {
    const session = getSession(fileId)
    if (session.pointer <= 0) return
    session.pointer--
    return session.history[session.pointer]?.content
  }

  function redo(fileId: string) {
    const session = getSession(fileId)
    if (session.pointer >= session.history.length - 1) return
    session.pointer++
    return session.history[session.pointer]?.content
  }

  return (
    <EditorSessionContext.Provider
      value={{ getSession, pushChange, undo, redo }}
    >
      {children}
    </EditorSessionContext.Provider>
  )
}

export function useEditorSession() {
  const context = useContext( EditorSessionContext )
  if ( !context ) throw new Error("useEditorSession must be used inside provider")
  return context
}
