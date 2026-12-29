import type { RouteObject } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { GuestRoute, ProtectedRoute, RequireRole } from '@/features/auth/guards'
import { LoginPage } from '@/features/auth/LoginPage'
import { RegisterPage } from '@/features/auth/RegisterPage'
import { ProfilePage } from '@/features/profile/ProfilePage'
import { OverviewPage } from '@/features/overview/OverviewPage'
import { AdminPage, DashboardPage, NotePage, NotesPage, PlanPage, PlansPage, ProgressPage, SubjectPage, SubjectsPage, TopicPage } from './lazyPages'
import { NotFoundPage, RouteErrorPage } from './pages'

export const routes: RouteObject[] = [
  {
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <GuestRoute />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { index: true, element: <OverviewPage /> },
              { path: '/profile', element: <ProfilePage /> },
              { path: '/dashboard', element: <DashboardPage /> },
              { path: '/subjects', element: <SubjectsPage /> },
              { path: '/subjects/:subjectId', element: <SubjectPage /> },
              { path: '/subjects/:subjectId/topics/:topicId', element: <TopicPage /> },
              { path: '/progress', element: <ProgressPage /> },
              { path: '/notes', element: <NotesPage /> },
              { path: '/notes/:noteId', element: <NotePage /> },
              { path: '/study-plans', element: <PlansPage /> },
              { path: '/study-plans/:planId', element: <PlanPage /> },
              { element: <RequireRole role="ADMIN" />, children: [{ path: '/admin/academic', element: <AdminPage /> }] },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
]
