import { Link, useNavigate, useParams } from 'react-router'
import { PageHeader } from '@/components/common/PageHeader'
import { Query } from '@/components/common/Query'
import { ConfirmButton } from '@/components/common/widgets'
import { Card } from '@/components/ui/card'
import { useAction } from '@/hooks/useAction'
import { notesApi, useNote } from './api'
import { NoteForm } from './NoteForm'

export function NotePage() {
  const { noteId = '' } = useParams()
  const note = useNote(noteId)
  const navigate = useNavigate()
  const remove = useAction(notesApi.remove, ['notes'], () => void navigate('/notes'))

  return (
    <Query query={note}>{(n) => (
      <>
        <PageHeader title={n.title} description={`Updated ${new Date(n.updatedAt).toLocaleString()}`} />
        <p className="mb-4"><Link to="/notes" className="underline">Back to notes</Link></p>
        <Card className="space-y-3">
          <NoteForm note={n} action={(body) => notesApi.update(n.id, body)} />
          <ConfirmButton trigger="Delete note" title="Delete this note?" description="This cannot be undone."
            onConfirm={() => remove.mutateAsync(n.id)} />
        </Card>
      </>
    )}</Query>
  )
}
