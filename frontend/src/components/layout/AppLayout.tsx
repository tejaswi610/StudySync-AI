import { LogOut, Moon, Sun } from 'lucide-react'
import { Suspense } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { LoadingState } from '@/components/feedback/states'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/AuthContext'
import { MobileNav } from './MobileNav'
import { navigation } from './navigation'
import { NavLinks } from './NavLinks'
import { useTheme } from './theme'

export function AppLayout() {
  const { dark, toggle } = useTheme()
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  // Detail pages take the name of their section.
  const current = navigation.find((item) => item.path !== '/' && pathname.startsWith(item.path))

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:bg-card focus:p-3">Skip to content</a>
      <aside className="sticky top-0 hidden h-dvh border-r border-border bg-card p-4 lg:block">
        <p className="mb-6 px-3 text-xl font-bold">StudySync AI</p>
        <NavLinks />
      </aside>
      <div className="min-w-0">
        <div className="flex h-16 items-center gap-3 border-b border-border px-4 sm:px-8">
          <MobileNav />
          <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
            <ol className="flex gap-2">
              <li><Link to="/" className="hover:underline">Home</Link></li>
              {pathname !== '/' && <li aria-current="page">/ {current?.label ?? 'Not found'}</li>}
            </ol>
          </nav>
          <Button variant="ghost" size="icon" className="ml-auto" onClick={toggle}
            aria-label={dark ? 'Use light theme' : 'Use dark theme'}>
            {dark ? <Sun /> : <Moon />}
          </Button>
          <span className="hidden max-w-40 truncate text-sm sm:inline">{user?.fullName}</span>
          <Button variant="outline" onClick={logout}><LogOut className="size-4" aria-hidden />Log out</Button>
        </div>
        <main id="main" className="mx-auto max-w-5xl px-4 py-8 sm:px-8"><Suspense key={pathname} fallback={<LoadingState />}><Outlet /></Suspense></main>
      </div>
    </div>
  )
}
