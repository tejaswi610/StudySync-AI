import { z } from 'zod'
import { TextArea } from '@/components/common/fields'
import { TextField } from '@/components/common/TextField'
import { Button } from '@/components/ui/button'
import { TopicSelect } from '@/features/academic/TopicSelect'
import { useMyTopics } from '@/features/academic/useMyTopics'
import { LoadingState } from '@/components/feedback/states'
import { useSubmitForm } from '@/hooks/useSubmitForm'
import type { Note } from '@/types/domain'
import type { NoteInput } from './api'

const schema = z.object({
  topicId: z.string(),
  title: z.string().trim().min(1, 'Enter a title').max(200, 'Use 200 characters or fewer'),
  content: z.string().max(100_000, 'This note is too long').refine((v) => v.trim() !== '', 'Write something'),
})

interface Props { note?: Note; action: (body: NoteInput) => Promise<unknown>; onSaved?: () => void }

function Fields({ note, action, onSaved, topics }: Props & { topics: { id: string; name: string }[] }) {
  const form = useSubmitForm({
    schema,
    defaults: { topicId: note?.topicId ?? '', title: note?.title ?? '', content: note?.content ?? '' },
    action: (v) => action({ ...v, topicId: v.topicId || null }),
    invalidates: ['notes', 'note'],
    onSuccess: onSaved,
    resetAfter: !note,
  })
  return (
    <form onSubmit={form.onSubmit} noValidate className="space-y-3">
      {form.errors.root && <p role="alert" className="text-destructive">{form.errors.root.message}</p>}
      <TextField label="Title" error={form.errors.title?.message} {...form.register('title')} />
      <TextArea label="Content" error={form.errors.content?.message} {...form.register('content')} />
      <TopicSelect topics={topics} current={note?.topicId} {...form.register('topicId')} />
      <Button type="submit" disabled={form.busy}>{note ? 'Save note' : 'Add note'}</Button>
      {form.saved && <p role="status">Note saved.</p>}
    </form>
  )
}

export function NoteForm(props: Props) {
  const { topics, isPending } = useMyTopics()
  return isPending ? <LoadingState label="Loading topics" /> : <Fields {...props} topics={topics} />
}
