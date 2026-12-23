import { Navigate, Outlet, useLocation } from 'react-router'
import { EmptyState } from '@/components/feedback/states'
import { useAuth } from './AuthContext'
import type { Role } from './types'

export function ProtectedRoute() {
  const { user, notice } = useAuth()
  const { pathname, search } = useLocation()
  if (user) return <Outlet />
  // After a deliberate logout, do not send the next person back to the same page.
  const state = notice === 'loggedOut' ? undefined : { from: pathname + search }
  return <Navigate to="/login" replace state={state} />
}

/** Login and registration: signed-in users are sent on their way. */
export function GuestRoute() {
  const { user } = useAuth()
  const from = (useLocation().state as { from?: string } | null)?.from
  return user ? <Navigate to={from ?? '/'} replace /> : <Outlet />
}

export function RequireRole({ role }: { role: Role }) {
  const { user } = useAuth()
  if (user?.role === role) return <Outlet />
  return <EmptyState title="You do not have access to this page">It needs the {role} role.</EmptyState>
}
