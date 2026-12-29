import { Link } from 'react-router'
import { Card } from '@/components/ui/card'
import type { StudyTask } from '@/types/domain'
import { formatDay } from '@/utils/dates'
import { label } from '@/utils/text'

export function TaskSummary({ title, tasks, empty }: { title: string; tasks: StudyTask[]; empty: string }) {
  return (
    <Card>
      <h2 className="mb-2 font-bold">{title}</h2>
      {tasks.length === 0 ? <p className="text-muted-foreground">{empty}</p> : (
        <ul className="space-y-2">
          {tasks.map((t) => (
            <li key={t.id} className="flex flex-wrap justify-between gap-2">
              <Link to={`/study-plans/${t.studyPlanId}`} className="underline">{t.title}</Link>
              <span className="text-sm text-muted-foreground">{formatDay(t.scheduledDate)} · {t.estimatedMinutes} min · {label(t.status)}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
