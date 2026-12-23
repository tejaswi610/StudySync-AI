import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { setAccessToken, setForbiddenHandler, setSessionExpiredHandler } from '@/services/api/client'
import { AuthContext, type Auth, type AuthNotice } from './AuthContext'
import { authService } from './authService'
import type { AuthResponse, User } from './types'

const ME = ['auth', 'me'] as const

export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useQueryClient()
  // Null means signed out. The token lives in memory, so a page load always starts signed out.
  const [expiresAt, setExpiresAt] = useState<number | null>(null)
  const [notice, setNotice] = useState<AuthNotice>(null)

  const me = useQuery<User>({
    queryKey: ME,
    queryFn: ({ signal }) => authService.me(signal),
    enabled: expiresAt !== null,
  })

  const end = useCallback((reason: AuthNotice) => {
    setAccessToken(null)
    setExpiresAt(null)
    setNotice(reason)
    void client.cancelQueries()
    client.clear() // Nothing from one account may be shown to the next.
  }, [client])

  const start = useCallback((response: AuthResponse, reason: AuthNotice) => {
    client.clear()
    setAccessToken(response.accessToken)
    client.setQueryData(ME, response.user)
    setExpiresAt(Date.now() + response.expiresIn * 1000)
    setNotice(reason)
  }, [client])

  useEffect(() => {
    setSessionExpiredHandler(() => end('expired'))
    setForbiddenHandler(() => void client.invalidateQueries({ queryKey: ME }))
    return () => {
      setSessionExpiredHandler(() => {})
      setForbiddenHandler(() => {})
    }
  }, [client, end])

  // Sign out when the token runs out, without waiting for a request to fail.
  useEffect(() => {
    if (expiresAt === null) return
    const delay = Math.min(Math.max(expiresAt - Date.now(), 0), 2 ** 31 - 1)
    const timer = setTimeout(() => end('expired'), delay)
    return () => clearTimeout(timer)
  }, [expiresAt, end])

  const user = expiresAt === null ? null : (me.data ?? null)

  const value = useMemo<Auth>(() => ({
    user,
    notice,
    login: async (values) => start(await authService.login(values), null),
    register: async (values) => start(await authService.register(values), 'registered'),
    logout: () => end('loggedOut'),
  }), [user, notice, start, end])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
