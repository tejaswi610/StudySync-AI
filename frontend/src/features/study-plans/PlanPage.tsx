import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { SelectField } from '@/components/common/fields'
import { PageHeader } from '@/components/common/PageHeader'
import { Query } from '@/components/common/Query'
import { ActionError, ConfirmButton } from '@/components/common/widgets'
import { EmptyState } from '@/components/feedback/states'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useMyTopics } from '@/features/academic/useMyTopics'
import { useAction } from '@/hooks/useAction'
import { planStatuses, taskStatuses, type PlanStatus, type StudyPlan, type StudyTask, type TaskStatus } from '@/types/domain'
import { formatDay } from '@/utils/dates'
import { plansApi, usePlan, usePlanTasks } from './api'
import { PlanForm, TaskForm } from './forms'
import { label } from '@/utils/text'

const keys = ['tasks', 'dashboard'] as const

function TaskItem({ plan, task, topics }: { plan: StudyPlan; task: StudyTask; topics: { id: string; name: string }[] }) {
  const [editing, setEditing] = useState(false)
  const status = useAction((s: TaskStatus) => plansApi.setTaskStatus(task.id, s), keys)
  const remove = useAction(plansApi.removeTask, keys)
  return (
    <li>
      <Card className="space-y-3 p-4">
        <h3 className="font-bold">{task.title}</h3>
        <p className="text-sm text-muted-foreground">{formatDay(task.scheduledDate)} · {task.estimatedMinutes} min</p>
        {task.description && <p className="whitespace-pre-wrap">{task.description}</p>}
        <div className="flex flex-wrap items-end gap-2">
          <SelectField label="Task status" value={task.status} disabled={status.isPending}
            onChange={(e) => status.mutate(e.target.value as TaskStatus)}>
            {taskStatuses.map((s) => <option key={s} value={s}>{label(s)}</option>)}
          </SelectField>
          <Button variant="outline" onClick={() => setEditing(!editing)}>{editing ? 'Cancel edit' : 'Edit'}</Button>
          <ConfirmButton trigger="Delete" title="Delete this task?" description="This cannot be undone."
            onConfirm={() => remove.mutateAsync(task.id)} />
        </div>
        <ActionError error={status.error} />
        {editing && <TaskForm plan={plan} task={task} topics={topics}
          action={(body) => plansApi.updateTask(task.id, body)} onSaved={() => setEditing(false)} />}
      </Card>
    </li>
  )
}

function PlanDetail({ plan }: { plan: StudyPlan }) {
  const [editing, setEditing] = useState(false)
  const navigate = useNavigate()
  const tasks = usePlanTasks(plan.id)
  const { topics, isPending } = useMyTopics()
  const status = useAction((s: PlanStatus) => plansApi.setStatus(plan.id, s), ['plan', 'plans', 'tasks', 'dashboard'])
  const remove = useAction(plansApi.remove, ['plans', 'dashboard'], () => void navigate('/study-plans'))

  return (
    <>
      <PageHeader title={plan.title} description={`${formatDay(plan.startDate)} to ${formatDay(plan.endDate)}`} />
      <p className="mb-4"><Link to="/study-plans" className="underline">Back to plans</Link></p>
      <Card className="mb-6 space-y-3">
        <div className="flex flex-wrap items-end gap-2">
          <SelectField label="Plan status" value={plan.status} onChange={(e) => status.mutate(e.target.value as PlanStatus)}>
            {planStatuses.map((s) => <option key={s} value={s}>{label(s)}</option>)}
          </SelectField>
          <Button variant="outline" onClick={() => setEditing(!editing)}>{editing ? 'Cancel edit' : 'Edit plan'}</Button>
          <ConfirmButton trigger="Delete plan" title="Delete this plan?" description="Its tasks are deleted too."
            onConfirm={() => remove.mutateAsync(plan.id)} />
        </div>
        <ActionError error={status.error} />
        {editing && <PlanForm plan={plan} action={(body) => plansApi.update(plan.id, body)} onSaved={() => setEditing(false)} />}
      </Card>
      <Query query={tasks}>{(list) => list.length === 0
        ? <EmptyState title="No tasks yet">Add one below.</EmptyState>
        : <ul className="space-y-2">{list.map((t) => <TaskItem key={t.id} plan={plan} task={t} topics={topics} />)}</ul>}</Query>
      {!isPending && <Card className="mt-6"><h2 className="mb-3 font-bold">New task</h2>
        <TaskForm plan={plan} topics={topics} action={(body) => plansApi.createTask(plan.id, body)} /></Card>}
    </>
  )
}

export function PlanPage() {
  const { planId = '' } = useParams()
  const plan = usePlan(planId)
  return <Query query={plan}>{(p) => <PlanDetail key={p.id} plan={p} />}</Query>
}
