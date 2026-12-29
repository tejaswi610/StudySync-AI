import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '@/components/common/PageHeader'
import { ErrorState, LoadingState } from '@/components/feedback/states'
import { Card } from '@/components/ui/card'
import { useAuth } from '@/features/auth/AuthContext'
import { toApiError } from '@/services/api/errors'
import { getHealth } from './api'

export function OverviewPage() {
  const health = useQuery({ queryKey: ['health'], queryFn: ({ signal }) => getHealth(signal) })

  const { user, notice } = useAuth()

  return (
    <>
      <PageHeader title={`Welcome, ${user?.fullName ?? ''}`} description="Check the server connection, or open your dashboard from the menu." />
      {notice === 'registered' && <p role="status" className="mb-4 font-semibold">Account created. You are signed in.</p>}
      {health.isPending && <LoadingState label="Checking the server" />}
      {health.isError && <ErrorState message={toApiError(health.error).message} onRetry={() => void health.refetch()} />}
      {health.isSuccess && (
        <Card>
          <h2 className="font-bold">Server connection</h2>
          <p className="text-muted-foreground">{health.data.application} reports {health.data.status}.</p>
        </Card>
      )}
    </>
  )
}
