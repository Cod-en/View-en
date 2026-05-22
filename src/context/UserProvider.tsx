'use client'
import { User } from "../../types"
import { signOut, useSession } from "next-auth/react"
import { createContext, SetStateAction, useContext, useEffect, useState } from "react"

interface Auth {
  error: string
  status: string
  deleted: boolean
  user: User | null
  setRefresh: React.Dispatch<SetStateAction<boolean>>
  setDeleted: React.Dispatch<SetStateAction<boolean>>
  setUser: React.Dispatch<SetStateAction<User | null>>
}
const UserContext = createContext< Auth | undefined >( undefined )

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
  const [ error , setError ] = useState('')
  const { data: session , status } = useSession()
  const [ refresh , setRefresh ] = useState(true)
  const [ deleted , setDeleted ] = useState(false)
  const [ user , setUser ] = useState< User | null >( null )

  useEffect(() => {
    if (status === "authenticated" && session.user) {
      const fetchExtraUserData = async () => {
        setError('')
        if ( !user ) setUser({ ...session.user, type: 'REGULAR' , blurred: false , visible: true })
        try {
          const res = await fetch('/api/users/', {
            headers: {
            'Content-Type': 'application/json',
            'authorization': `Bearer ${session.user?.id}`,
            }
          });

          const contentType = res.headers.get('content-type')

          if (!contentType || !contentType.includes('application/json')) return setError('Failed to receive response. Try again please.')
          const extra = await res.json();
          if (!res.ok) {
            setError(extra.error)
            if (extra.error === 'User not found') {
              signOut()
              setDeleted(true)
            }
          }
          else setUser({ ...session.user, ...extra })
        } catch {
          setError('Failed to load user details. Try again please.')
        }
      };
      fetchExtraUserData();
    } else {
      setUser(null);
    }
  }, [ session , status , refresh ]);

  return (
    <UserContext.Provider value={{ user, status, error, setUser, deleted , setRefresh, setDeleted }}>
      { children }
    </UserContext.Provider>
  )
}

export function useUser() {
  const context = useContext(UserContext);
  
  if (!context) throw new Error('useUSer must be used within an UserContext');
  
  return context;
}