import { NavLink } from 'react-router'
import { cn } from '@/lib/utils'
import { navigation } from './navigation'

export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {navigation.map(({ path, label, icon: Icon }) => (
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
