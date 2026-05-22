'use client'
import { TimelineEvent } from "../types";
import { createContext, useContext, useState } from "react"
// Keeps track of all update actions carried out for file type tabs and project code

interface Timeline {
  events: TimelineEvent[];
  pushEvent: (event: TimelineEvent) => void;
}

const Timelines = createContext< Timeline | undefined >( undefined )

export const TimelinesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ events, setEvents ] = useState<TimelineEvent[]>([]);

  function pushEvent(event: TimelineEvent) {
    setEvents((prev) => [ event , ...prev ].slice(0, 200));
  }

  return (
    <Timelines.Provider value={{ events, pushEvent }}>
      {children}
    </Timelines.Provider>
  )
}

export const useTimelines = () => {
  const context = useContext( Timelines )

  if ( !context ) throw new Error('useTimelines must be used in a glass Timeline Provider')

  return context
}