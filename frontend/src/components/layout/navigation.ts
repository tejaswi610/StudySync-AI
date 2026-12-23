import type { Role } from '@/features/auth/types'
import { BookOpen, CalendarCheck, GraduationCap, LayoutDashboard, NotebookPen, Settings2, TrendingUp, User } from 'lucide-react'

/** `milestone` marks sections that are not built yet. Remove it when the real page lands. */
export const navigation = [
  { path: '/', label: 'Overview', icon: LayoutDashboard },
  { path: '/dashboard', label: 'Dashboard', icon: GraduationCap, milestone: 3 },
  { path: '/subjects', label: 'Subjects', icon: BookOpen, milestone: 3 },
  { path: '/progress', label: 'Progress', icon: TrendingUp, milestone: 3 },
  { path: '/notes', label: 'Notes', icon: NotebookPen, milestone: 4 },
  { path: '/study-plans', label: 'Study plans', icon: CalendarCheck, milestone: 4 },
  { path: '/profile', label: 'Profile', icon: User },
  { path: '/admin/academic', label: 'Academic setup', icon: Settings2, milestone: 3, role: 'ADMIN' },
] as const satisfies readonly { role?: Role; [key: string]: unknown }[]

/** Hides links the role cannot use. This is convenience only: the server enforces access. */
export const navigationFor = (role: Role) => navigation.filter((item) => !('role' in item) || item.role === role)
