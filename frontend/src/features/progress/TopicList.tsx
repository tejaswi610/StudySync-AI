import { Link } from 'react-router'
import { Card } from '@/components/ui/card'
import type { Progress } from '@/types/domain'
import { label } from '@/utils/text'

export function TopicList({ title, rows, empty }: { title: string; rows: Progress[]; empty: string }) {
  return (
    <Card>
      <h2 className="mb-2 font-bold">{title}</h2>
      {rows.length === 0 ? <p className="text-muted-foreground">{empty}</p> : (
        <ul className="space-y-2">
          {rows.map((r) => (
            <li key={r.topicId} className="flex flex-wrap justify-between gap-2">
              <Link to={`/subjects/${r.subjectId}/topics/${r.topicId}`} className="underline">{r.topicTitle}</Link>
              <span className="text-sm text-muted-foreground">{label(r.status)} · {r.masteryScore}%</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
