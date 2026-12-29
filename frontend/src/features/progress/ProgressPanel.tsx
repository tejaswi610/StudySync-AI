import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { SelectField } from '@/components/common/fields'
import { Query } from '@/components/common/Query'
import { TextField } from '@/components/common/TextField'
import { ActionError } from '@/components/common/widgets'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useAction } from '@/hooks/useAction'
import { useSubmitForm } from '@/hooks/useSubmitForm'
import { progressStatuses, type Progress } from '@/types/domain'
import { toDateInput } from '@/utils/dates'
import { progressApi, progressKeys } from './api'
import { label } from '@/utils/text'

const schema = z.object({
  status: z.enum(progressStatuses),
  masteryScore: z.number('Enter a number from 0 to 100').min(0, 'Minimum is 0').max(100, 'Maximum is 100')
    .multipleOf(0.01, 'Use at most 2 decimals'),
  reviewDate: z.string(),
})

function ProgressForm({ progress }: { progress: Progress }) {
  const original = progress.nextReviewAt ? toDateInput(progress.nextReviewAt) : ''
  const form = useSubmitForm({
    schema,
    defaults: { status: progress.status, masteryScore: progress.masteryScore, reviewDate: original },
    // PUT replaces the review time, so an untouched date is sent back exactly as it was.
    action: ({ status, masteryScore, reviewDate }) => progressApi.update(progress.topicId, {
      status, masteryScore,
      nextReviewAt: reviewDate === original ? progress.nextReviewAt
        : reviewDate ? new Date(`${reviewDate}T09:00:00`).toISOString() : null,
    }),
    invalidates: progressKeys,
  })
  return (
    <form onSubmit={form.onSubmit} noValidate className="space-y-3">
      {form.errors.root && <p role="alert" className="text-destructive">{form.errors.root.message}</p>}
      <SelectField label="Status" {...form.register('status')}>
        {progressStatuses.map((s) => <option key={s} value={s}>{label(s)}</option>)}
      </SelectField>
      <TextField label="Mastery (0 to 100)" type="number" min={0} max={100} step="0.01"
        error={form.errors.masteryScore?.message} {...form.register('masteryScore', { valueAsNumber: true })} />
      <TextField label="Next review (optional)" type="date" {...form.register('reviewDate')} />
      <Button type="submit" disabled={form.busy}>Save progress</Button>
      {form.saved && <p role="status">Progress saved.</p>}
    </form>
  )
}

export function ProgressPanel({ topicId }: { topicId: string }) {
  const progress = useQuery({ queryKey: ['progress', 'one', topicId], queryFn: ({ signal }) => progressApi.one(topicId, signal) })
  const complete = useAction(progressApi.complete, progressKeys)
  return (
    <Card className="max-w-lg space-y-4">
      <h2 className="text-xl font-bold">Your progress</h2>
      <Query query={progress}>{(p) => (
        <>
          <Button variant="outline" disabled={complete.isPending || p.status === 'COMPLETED'} onClick={() => complete.mutate(topicId)}>
            {p.status === 'COMPLETED' ? 'Completed' : 'Mark as completed'}
          </Button>
          <ActionError error={complete.error} />
          {/* Remounts with fresh values whenever the server row changes. */}
          <ProgressForm key={p.updatedAt} progress={p} />
        </>
      )}</Query>
    </Card>
  )
}
