import type { RouteObject } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { navigation } from '@/components/layout/navigation'
import { OverviewPage } from '@/features/overview/OverviewPage'
import { NotBuiltPage, NotFoundPage, RouteErrorPage } from './pages'

export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <OverviewPage /> },
      ...navigation.flatMap((item) => ('milestone' in item
        ? [{ path: item.path, element: <NotBuiltPage title={item.label} milestone={item.milestone} /> }]
        : [])),
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
