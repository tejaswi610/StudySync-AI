import { Link, useParams } from 'react-router'
import { PageHeader } from '@/components/common/PageHeader'
import { Query } from '@/components/common/Query'
import { Card } from '@/components/ui/card'
import { ProgressPanel } from '@/features/progress/ProgressPanel'
import { useMySubjects, useTopic } from './hooks'

export function TopicPage() {
  const { topicId = '' } = useParams()
  const topic = useTopic(topicId)
  const mine = useMySubjects()

  return (
    <Query query={topic}>{(t) => (
      <>
        <PageHeader title={t.title} description={`Topic ${t.sequenceNumber}`} />
        <p className="mb-4"><Link to={`/subjects/${t.subjectId}`} className="underline">Back to subject</Link></p>
        <Card className="mb-4 whitespace-pre-wrap">{t.description || 'No description.'}</Card>
        {mine.data && (mine.data.some((s) => s.id === t.subjectId)
          ? <ProgressPanel topicId={t.id} />
          : <Card>Enrol in the subject to track this topic.</Card>)}
      </>
    )}</Query>
  )
}
