import { Link, useParams } from 'react-router'
import { PageHeader } from '@/components/common/PageHeader'
import { Query } from '@/components/common/Query'
import { ProgressBar } from '@/components/common/widgets'
import { EmptyState } from '@/components/feedback/states'
import { Card } from '@/components/ui/card'
import { useAllProgress } from '@/features/progress/api'
import { EnrolButton } from './EnrolButton'
import { useMySubjects, useSubject, useTopics } from './hooks'
import { label } from '@/utils/text'

export function SubjectPage() {
  const { subjectId = '' } = useParams()
  const subject = useSubject(subjectId)
  const topics = useTopics(subjectId)
  const mine = useMySubjects()
  const progress = useAllProgress()
  const enrolled = mine.data?.some((s) => s.id === subjectId) ?? false
  const rows = new Map(progress.data?.map((p) => [p.topicId, p]))

  return (
    <Query query={subject}>{(s) => (
      <>
        <PageHeader title={s.name} description={`${s.code} · ${s.branchName}`} />
        {mine.data && !enrolled && <Card className="mb-4"><p className="mb-2">Enrol to track your progress.</p><EnrolButton subjectId={s.id} /></Card>}
        <Query query={topics}>{(list) => {
          if (list.length === 0) return <EmptyState title="No topics yet">An admin has not added any.</EmptyState>
          const done = list.filter((t) => rows.get(t.id)?.status === 'COMPLETED').length
          const mastery = list.reduce((sum, t) => sum + (rows.get(t.id)?.masteryScore ?? 0), 0) / list.length
          return (
            <>
              {enrolled && progress.data && (
                <Card className="mb-4 space-y-3">
                  <ProgressBar name={`Completed ${done} of ${list.length} topics`} value={(done / list.length) * 100} />
                  <ProgressBar name="Average mastery" value={mastery} />
                </Card>
              )}
              <ol className="space-y-2">
                {list.map((t) => (
                  <li key={t.id}>
                    <Card className="flex flex-wrap items-center justify-between gap-2 p-4">
                      <Link to={`/subjects/${s.id}/topics/${t.id}`} className="font-semibold hover:underline">{t.sequenceNumber}. {t.title}</Link>
                      {enrolled && progress.data && (
                        <span className="text-sm text-muted-foreground">
                          {label(rows.get(t.id)?.status ?? 'NOT_STARTED')} · {rows.get(t.id)?.masteryScore ?? 0}% mastery
                        </span>
                      )}
                    </Card>
                  </li>
                ))}
              </ol>
            </>
          )
        }}</Query>
      </>
    )}</Query>
  )
}
