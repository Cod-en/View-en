'use client'
import { SessionProvider as Sessions } from "next-auth/react";

export const SessionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <Sessions>
      {children}
    </Sessions>
  )
}