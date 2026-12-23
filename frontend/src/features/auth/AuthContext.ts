import { createContext, useContext } from 'react'
import type { LoginValues, RegisterValues } from './schemas'
import type { User } from './types'

/** Why the last session change happened, so pages can say so. */
export type AuthNotice = 'registered' | 'expired' | 'loggedOut' | null

export interface Auth {
  user: User | null
  notice: AuthNotice
  login: (values: LoginValues) => Promise<void>
  register: (values: RegisterValues) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<Auth | null>(null)

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be used inside AuthProvider')
  return auth
}
