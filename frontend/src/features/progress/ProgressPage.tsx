import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '@/components/common/PageHeader'
import { Query } from '@/components/common/Query'
import { ProgressBar, Stat } from '@/components/common/widgets'
import { Card } from '@/components/ui/card'
import { useMySubjects } from '@/features/academic/hooks'
import { progressApi, useAllProgress } from './api'
import { TopicList } from './TopicList'

export function ProgressPage() {
  const summary = useQuery({ queryKey: ['progress', 'summary'], queryFn: ({ signal }) => progressApi.summary(signal) })
  const weak = useQuery({ queryKey: ['progress', 'weak'], queryFn: ({ signal }) => progressApi.weak(signal) })
  const due = useQuery({ queryKey: ['progress', 'revision'], queryFn: ({ signal }) => progressApi.revision(signal) })
  const all = useAllProgress()
  const subjects = useMySubjects()

  return (
    <>
      <PageHeader title="Progress" description="Across the subjects you are enrolled in." />
      <div className="space-y-4">
        <Query query={summary}>{(s) => (
          <>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat name="Completed" value={s.completedTopics} />
              <Stat name="In progress" value={s.inProgressTopics} />
              <Stat name="Not started" value={s.notStartedTopics} />
              <Stat name="Average mastery" value={`${s.averageMastery}%`} />
            </dl>
            <Card><ProgressBar name="Overall completion" value={s.completionPercentage} /></Card>
          </>
        )}</Query>
        <Query query={all}>{(rows) => (
          <Card className="space-y-3">
            <h2 className="font-bold">By subject</h2>
            {subjects.data?.length === 0 && <p className="text-muted-foreground">Enrol in a subject to see progress.</p>}
            {subjects.data?.map((s) => {
              const mine = rows.filter((r) => r.subjectId === s.id)
              const done = mine.filter((r) => r.status === 'COMPLETED').length
              return <ProgressBar key={s.id} name={`${s.name} (${done}/${mine.length})`} value={mine.length ? (done / mine.length) * 100 : 0} />
            })}
          </Card>
        )}</Query>
        <Query query={weak}>{(rows) => <TopicList title="Weak topics" rows={rows} empty="No weak topics." />}</Query>
        <Query query={due}>{(rows) => <TopicList title="Revision due" rows={rows} empty="Nothing is due." />}</Query>
      </div>
    </>
  )
}
