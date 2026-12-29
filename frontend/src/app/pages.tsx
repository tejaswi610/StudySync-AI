import { Link, useRouteError } from 'react-router'
import { EmptyState, ErrorState } from '@/components/feedback/states'

export function NotFoundPage() {
  return (
    <EmptyState title="Page not found">
      <Link to="/" className="underline">Go to the overview</Link>
    </EmptyState>
  )
}

/** Shows a plain message; stack traces never reach the screen. */
export function RouteErrorPage() {
  useRouteError()
  return <ErrorState message="This page could not be shown." onRetry={() => window.location.reload()} />
}
