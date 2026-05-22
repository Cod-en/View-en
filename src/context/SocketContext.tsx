"use client";
import { socketUrl } from "./../utils/env";
import { useSession } from "next-auth/react";
import { io , Socket } from "socket.io-client";
import { createContext, Dispatch, SetStateAction, useContext, useEffect, useState } from "react";

type SocketStatus = 'Failed' | 'Trying' | 'Connected' | 'Disconnected'

interface SocketSet {
  ready: boolean,
  status: SocketStatus,
  socket: Socket | null,
  setRetry: Dispatch<SetStateAction<boolean>>
}

const SocketContext = createContext<SocketSet | undefined>( undefined );

export const SocketProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const { status: state } = useSession()
  const [ ready, setReady] = useState(false)
  const [ retry, setRetry] = useState(false)
  const [ socket, setSocket] = useState<Socket | null>(null)
  const [ status, setStatus ] = useState< SocketStatus >('Disconnected')

  useEffect(() => {

    const connectSocket = async () => {
      try {
        const s = io( socketUrl , {
          autoConnect: true,
          reconnection: true,
          withCredentials: true,
          reconnectionDelay: 2000,
          reconnectionAttempts: 10,
          transports: ["websocket", "polling"]
        });

        s.on("connect_error", () => setStatus('Failed'));

        s.on("reconnect", () => setStatus('Trying'));

        setSocket(s);

        s.on("connect", () => {
          setReady(true)
          setStatus('Connected')
        });
        
        s.on("disconnect", () => {
          setReady(false)
          setStatus('Disconnected')
        });

      } catch (err) {
        console.error("Failed to initialize socket:", err);
      }
    };

    connectSocket();
    return () => {
      socket?.disconnect()
    }
  }, [ state , retry ]);

  return (
    <SocketContext.Provider value={{ socket, status, ready , setRetry }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const context = useContext(SocketContext);
  
  if (!context) throw new Error('useSocket must be used within a SocketProvider');
  
  return context;
}
