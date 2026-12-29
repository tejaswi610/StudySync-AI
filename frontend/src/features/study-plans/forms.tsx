import { z } from 'zod'
import { TextArea } from '@/components/common/fields'
import { TextField } from '@/components/common/TextField'
import { Button } from '@/components/ui/button'
import { TopicSelect } from '@/features/academic/TopicSelect'
import { useSubmitForm } from '@/hooks/useSubmitForm'
import type { StudyPlan, StudyTask } from '@/types/domain'
import { toDateInput } from '@/utils/dates'
import type { PlanInput, TaskInput } from './api'

const title = z.string().trim().min(1, 'Enter a title').max(200, 'Use 200 characters or fewer')
const day = z.string().min(1, 'Choose a date')

export function PlanForm({ plan, action, onSaved }: { plan?: StudyPlan; action: (body: PlanInput) => Promise<unknown>; onSaved?: () => void }) {
  // Only new plans must end today or later, as on the backend.
  const schema = z.object({ title, startDate: day, endDate: day })
    .refine((v) => v.endDate >= v.startDate, { path: ['endDate'], message: 'End date is before the start date' })
    .refine((v) => plan !== undefined || v.endDate >= toDateInput(), { path: ['endDate'], message: 'End date is in the past' })
  const form = useSubmitForm({
    schema,
    defaults: { title: plan?.title ?? '', startDate: plan?.startDate ?? toDateInput(), endDate: plan?.endDate ?? '' },
    action, invalidates: ['plans', 'plan', 'tasks', 'dashboard'], onSuccess: onSaved, resetAfter: !plan,
  })
  return (
    <form onSubmit={form.onSubmit} noValidate className="space-y-3">
      {form.errors.root && <p role="alert" className="text-destructive">{form.errors.root.message}</p>}
      <TextField label="Plan title" error={form.errors.title?.message} {...form.register('title')} />
      <TextField label="Start date" type="date" error={form.errors.startDate?.message} {...form.register('startDate')} />
      <TextField label="End date" type="date" error={form.errors.endDate?.message} {...form.register('endDate')} />
      <Button type="submit" disabled={form.busy}>{plan ? 'Save plan' : 'Create plan'}</Button>
    </form>
  )
}

export function TaskForm({ plan, task, topics, action, onSaved }: {
  plan: StudyPlan; task?: StudyTask; topics: { id: string; name: string }[]
  action: (body: TaskInput) => Promise<unknown>; onSaved?: () => void
}) {
  const schema = z.object({
    title, description: z.string().max(10_000, 'Too long'), topicId: z.string(),
    scheduledDate: day.refine((d) => d >= plan.startDate && d <= plan.endDate, 'Pick a date inside the plan'),
    estimatedMinutes: z.number('Enter the minutes').int('Use whole minutes').min(1, 'At least 1').max(1440, 'At most 1440'),
  })
  const form = useSubmitForm({
    schema,
    defaults: {
      title: task?.title ?? '', description: task?.description ?? '', topicId: task?.topicId ?? '',
      scheduledDate: task?.scheduledDate ?? plan.startDate, estimatedMinutes: task?.estimatedMinutes ?? 30,
    },
    action: (v) => action({ ...v, topicId: v.topicId || null }),
    invalidates: ['tasks', 'dashboard'], onSuccess: onSaved, resetAfter: !task,
  })
  return (
    <form onSubmit={form.onSubmit} noValidate className="space-y-3">
      {form.errors.root && <p role="alert" className="text-destructive">{form.errors.root.message}</p>}
      <TextField label="Task title" error={form.errors.title?.message} {...form.register('title')} />
      <TextArea label="Description (optional)" error={form.errors.description?.message} {...form.register('description')} />
      <TextField label="Date" type="date" min={plan.startDate} max={plan.endDate} error={form.errors.scheduledDate?.message} {...form.register('scheduledDate')} />
      <TextField label="Minutes" type="number" error={form.errors.estimatedMinutes?.message} {...form.register('estimatedMinutes', { valueAsNumber: true })} />
      <TopicSelect topics={topics} current={task?.topicId} {...form.register('topicId')} />
      <Button type="submit" disabled={form.busy}>{task ? 'Save task' : 'Add task'}</Button>
    </form>
  )
}
