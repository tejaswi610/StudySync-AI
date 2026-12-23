import { NavLink } from 'react-router'
import { useAuth } from '@/features/auth/AuthContext'
import { cn } from '@/lib/utils'
import { navigationFor } from './navigation'

export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth()
  if (!user) return null
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {navigationFor(user.role).map(({ path, label, icon: Icon }) => (
        <NavLink key={path} to={path} end={path === '/'} onClick={onNavigate}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-muted-foreground hover:bg-muted aria-[current=page]:font-bold aria-[current=page]:text-foreground">
          {({ isActive }) => (
            <>
              <Icon className="size-5" aria-hidden />
              {/* The active page is marked like a highlighted line in a textbook. */}
              <span className={cn('px-1', isActive && 'bg-marker')}>{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
