import type { Role } from '@/features/auth/types'
import { BookOpen, CalendarCheck, GraduationCap, LayoutDashboard, NotebookPen, Settings2, TrendingUp, User } from 'lucide-react'

export const navigation = [
  { path: '/', label: 'Overview', icon: LayoutDashboard },
  { path: '/dashboard', label: 'Dashboard', icon: GraduationCap },
  { path: '/subjects', label: 'Subjects', icon: BookOpen },
  { path: '/progress', label: 'Progress', icon: TrendingUp },
  { path: '/notes', label: 'Notes', icon: NotebookPen },
  { path: '/study-plans', label: 'Study plans', icon: CalendarCheck },
  { path: '/profile', label: 'Profile', icon: User },
  { path: '/admin/academic', label: 'Academic setup', icon: Settings2, role: 'ADMIN' },
] as const satisfies readonly { role?: Role; [key: string]: unknown }[]

/** Hides links the role cannot use. This is convenience only: the server enforces access. */
export const navigationFor = (role: Role) => navigation.filter((item) => !('role' in item) || item.role === role)
