import { BookOpen, CalendarCheck, GraduationCap, LayoutDashboard, NotebookPen, TrendingUp, User } from 'lucide-react'

/** `milestone` marks sections that are not built yet. Remove it when the real page lands. */
export const navigation = [
  { path: '/', label: 'Overview', icon: LayoutDashboard },
  { path: '/dashboard', label: 'Dashboard', icon: GraduationCap, milestone: 3 },
  { path: '/subjects', label: 'Subjects', icon: BookOpen, milestone: 3 },
  { path: '/progress', label: 'Progress', icon: TrendingUp, milestone: 3 },
  { path: '/notes', label: 'Notes', icon: NotebookPen, milestone: 4 },
  { path: '/study-plans', label: 'Study plans', icon: CalendarCheck, milestone: 4 },
  { path: '/profile', label: 'Profile', icon: User, milestone: 4 },
] as const
