import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '@/components/common/PageHeader'
import { ErrorState, LoadingState } from '@/components/feedback/states'
import { Card } from '@/components/ui/card'
import { toApiError } from '@/services/api/errors'
import { getHealth } from './api'

export function OverviewPage() {
  const health = useQuery({ queryKey: ['health'], queryFn: ({ signal }) => getHealth(signal) })

  return (
    <>
      <PageHeader title="Overview" description="Your subjects, notes and study plans will live here. Sign-in comes next." />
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
