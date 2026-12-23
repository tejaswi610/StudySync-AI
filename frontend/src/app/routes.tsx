import type { RouteObject } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { navigation } from '@/components/layout/navigation'
import { GuestRoute, ProtectedRoute, RequireRole } from '@/features/auth/guards'
import { LoginPage } from '@/features/auth/LoginPage'
import { RegisterPage } from '@/features/auth/RegisterPage'
import { ProfilePage } from '@/features/profile/ProfilePage'
import { OverviewPage } from '@/features/overview/OverviewPage'
import { NotBuiltPage, NotFoundPage, RouteErrorPage } from './pages'

const unbuilt = navigation.flatMap((item) => {
  if (!('milestone' in item)) return []
  const page = { path: item.path, element: <NotBuiltPage title={item.label} milestone={item.milestone} /> }
  return ['role' in item ? { element: <RequireRole role={item.role} />, children: [page] } : page]
})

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
              ...unbuilt,
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
]
