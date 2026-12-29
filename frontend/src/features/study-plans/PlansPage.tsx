import { Link } from 'react-router'
import { PageHeader } from '@/components/common/PageHeader'
import { Query } from '@/components/common/Query'
import { EmptyState } from '@/components/feedback/states'
import { Card } from '@/components/ui/card'
import { formatDay } from '@/utils/dates'
import { plansApi, useDueTasks, usePlans } from './api'
import { PlanForm } from './forms'
import { TaskSummary } from './TaskSummary'
import { label } from '@/utils/text'

export function PlansPage() {
  const plans = usePlans()
  const today = useDueTasks('today')
  const upcoming = useDueTasks('upcoming')
  const overdue = useDueTasks('overdue')

  return (
    <>
      <PageHeader title="Study plans" description="Plan your work and tick off tasks." />
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <Query query={today}>{(t) => <TaskSummary title="Today" tasks={t} empty="Nothing today." />}</Query>
        <Query query={upcoming}>{(t) => <TaskSummary title="Upcoming" tasks={t} empty="Nothing coming up." />}</Query>
        <Query query={overdue}>{(t) => <TaskSummary title="Overdue" tasks={t} empty="Nothing overdue." />}</Query>
      </div>
      <Card className="mb-6"><h2 className="mb-3 font-bold">New plan</h2><PlanForm action={plansApi.create} /></Card>
      <Query query={plans}>{(list) => list.length === 0
        ? <EmptyState title="No plans yet">Create one above.</EmptyState>
        : (
          <ul className="space-y-2">
            {list.map((p) => (
              <li key={p.id}>
                <Card className="p-4">
                  <Link to={`/study-plans/${p.id}`} className="font-bold hover:underline">{p.title}</Link>
                  <p className="text-sm text-muted-foreground">{formatDay(p.startDate)} to {formatDay(p.endDate)} · {label(p.status)}</p>
                </Card>
              </li>
            ))}
          </ul>
        )}</Query>
    </>
  )
}
