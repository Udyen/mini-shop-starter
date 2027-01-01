import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export type SignedInUser = { id: string; email: string }
type Role = 'customer' | 'admin'

export type Auth = {
  /** False until the saved session has been read. */
  ready: boolean
  user: SignedInUser | null
  /** Null while loading. This only decides what to show. Supabase enforces access. */
  role: Role | null
}

export function useAuth(): Auth {
  const [ready, setReady] = useState(!supabase)
  const [user, setUser] = useState<SignedInUser | null>(null)
  const [profile, setProfile] = useState<{ userId: string; role: Role } | null>(null)
  const userId = user?.id

  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const next = session ? { id: session.user.id, email: session.user.email ?? '' } : null
      // Keep the same object when only the token was refreshed.
      setUser((current) => (current?.id === next?.id && current?.email === next?.email ? current : next))
      setReady(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!supabase || !userId) return
    let current = true
    supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data }) => {
        // If the role cannot be read, treat the person as a customer.
        if (current) setProfile({ userId, role: data?.role === 'admin' ? 'admin' : 'customer' })
      })
    return () => {
      current = false
    }
  }, [userId])

  return { ready, user, role: profile && profile.userId === userId ? profile.role : null }
}
