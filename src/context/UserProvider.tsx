'use client'
import { User } from "../../types"
import { LowerCase } from "@/utils/functions"
import { signOut, useSession } from "next-auth/react"
import { createContext, SetStateAction, useContext, useEffect, useState } from "react"

interface Auth {
  error: string
  status: string
  deleted: boolean
  loading: boolean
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
  const [ loading , setLoading ] = useState(false)
  const [ deleted , setDeleted ] = useState(false)
  const [ user , setUser ] = useState< User | null >( null )

  useEffect(() => {
    if (status === "authenticated" && session.user) {
      const fetchExtraUserData = async () => {
        setError('')
        setLoading( true )
        if ( !user ) setUser({
          ...session.user,
          subname: LowerCase(session.user.name),
          type: 'REGULAR',
          blurred: false,
          visible: true,
          media: []
        })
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
          setLoading(false)
        } catch {
          setLoading(false)
          setError('Failed to load user details. Try again please.')
        }
      };
      fetchExtraUserData();
    } else {
      setUser(null);
    }
  }, [ session , status , refresh ]);

  return (
    <UserContext.Provider value={{ user, status, error, deleted , loading , setUser, setRefresh, setDeleted }}>
      { children }
    </UserContext.Provider>
  )
}

export function useUser() {
  const context = useContext(UserContext);
  
  if (!context) throw new Error('useUSer must be used within an UserContext');
  
  return context;
}