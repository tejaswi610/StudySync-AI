import { lazy } from 'react'

// Each page is downloaded when first visited.
export const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })))
export const SubjectsPage = lazy(() => import('@/features/academic/SubjectsPage').then((m) => ({ default: m.SubjectsPage })))
export const SubjectPage = lazy(() => import('@/features/academic/SubjectPage').then((m) => ({ default: m.SubjectPage })))
export const TopicPage = lazy(() => import('@/features/academic/TopicPage').then((m) => ({ default: m.TopicPage })))
export const ProgressPage = lazy(() => import('@/features/progress/ProgressPage').then((m) => ({ default: m.ProgressPage })))
export const NotesPage = lazy(() => import('@/features/notes/NotesPage').then((m) => ({ default: m.NotesPage })))
export const NotePage = lazy(() => import('@/features/notes/NotePage').then((m) => ({ default: m.NotePage })))
export const PlansPage = lazy(() => import('@/features/study-plans/PlansPage').then((m) => ({ default: m.PlansPage })))
export const PlanPage = lazy(() => import('@/features/study-plans/PlanPage').then((m) => ({ default: m.PlanPage })))
export const AdminPage = lazy(() => import('@/features/admin/AdminPage').then((m) => ({ default: m.AdminPage })))
