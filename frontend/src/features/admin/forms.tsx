import { z } from 'zod'
import { SelectField, TextArea } from '@/components/common/fields'
import { TextField } from '@/components/common/TextField'
import { Button } from '@/components/ui/button'
import type { BranchInput, SubjectInput, TopicInput } from '@/features/academic/api'
import { academicKeys } from '@/features/academic/keys'
import { useSubmitForm } from '@/hooks/useSubmitForm'
import type { Branch } from '@/types/domain'

const text = (max: number) => z.string().trim().min(1, 'Required').max(max, `Use ${max} characters or fewer`)
const code = (max: number) => text(max).regex(/^[A-Za-z0-9_-]+$/, 'Letters, numbers, - and _ only')

interface Common { submitLabel: string; onSaved?: () => void }
const rootError = (message?: string) => message && <p role="alert" className="text-destructive">{message}</p>

export function BranchForm({ initial, action, submitLabel, onSaved }: Common & { initial?: BranchInput; action: (v: BranchInput) => Promise<unknown> }) {
  const form = useSubmitForm({ schema: z.object({ name: text(100), code: code(20) }), defaults: { name: initial?.name ?? '', code: initial?.code ?? '' },
    action, invalidates: academicKeys, onSuccess: onSaved, resetAfter: !initial })
  return (
    <form onSubmit={form.onSubmit} noValidate className="space-y-2">
      {rootError(form.errors.root?.message)}
      <TextField label="Branch name" error={form.errors.name?.message} {...form.register('name')} />
      <TextField label="Branch code" error={form.errors.code?.message} {...form.register('code')} />
      <Button type="submit" disabled={form.busy}>{submitLabel}</Button>
    </form>
  )
}

export function SubjectForm({ initial, branches, action, submitLabel, onSaved }: Common & { initial: SubjectInput; branches: Branch[]; action: (v: SubjectInput) => Promise<unknown> }) {
  const form = useSubmitForm({ schema: z.object({ branchId: text(36), name: text(150), code: code(30) }), defaults: initial,
    action, invalidates: academicKeys, onSuccess: onSaved, resetAfter: initial.name === '' })
  return (
    <form onSubmit={form.onSubmit} noValidate className="space-y-2">
      {rootError(form.errors.root?.message)}
      <SelectField label="Belongs to branch" {...form.register('branchId')}>
        {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
      </SelectField>
      <TextField label="Subject name" error={form.errors.name?.message} {...form.register('name')} />
      <TextField label="Subject code" error={form.errors.code?.message} {...form.register('code')} />
      <Button type="submit" disabled={form.busy}>{submitLabel}</Button>
    </form>
  )
}

export function TopicForm({ initial, action, submitLabel, onSaved }: Common & { initial: TopicInput; action: (v: TopicInput) => Promise<unknown> }) {
  const schema = z.object({ title: text(200), description: z.string().max(10_000, 'Too long'),
    sequenceNumber: z.number('Enter a number').int('Whole numbers only').positive('Must be above 0') })
  const form = useSubmitForm({ schema, defaults: initial, action, invalidates: academicKeys, onSuccess: onSaved })
  return (
    <form onSubmit={form.onSubmit} noValidate className="space-y-2">
      {rootError(form.errors.root?.message)}
      <TextField label="Topic title" error={form.errors.title?.message} {...form.register('title')} />
      <TextArea label="Topic description" error={form.errors.description?.message} {...form.register('description')} />
      <TextField label="Position" type="number" error={form.errors.sequenceNumber?.message} {...form.register('sequenceNumber', { valueAsNumber: true })} />
      <Button type="submit" disabled={form.busy}>{submitLabel}</Button>
    </form>
  )
}
