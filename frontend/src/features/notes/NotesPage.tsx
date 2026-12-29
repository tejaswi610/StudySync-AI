import { useState } from 'react'
import { Link } from 'react-router'
import { SelectField } from '@/components/common/fields'
import { PageHeader } from '@/components/common/PageHeader'
import { Query } from '@/components/common/Query'
import { TextField } from '@/components/common/TextField'
import { Pagination } from '@/components/common/widgets'
import { EmptyState } from '@/components/feedback/states'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useMyTopics } from '@/features/academic/useMyTopics'
import { notesApi, useNotes } from './api'
import { NoteForm } from './NoteForm'

export function NotesPage() {
  const [draft, setDraft] = useState('')
  const [filter, setFilter] = useState({ keyword: '', topicId: '' })
  const [page, setPage] = useState(0)
  const notes = useNotes(filter.keyword, filter.topicId, page)
  const { topics } = useMyTopics()
  const apply = (next: typeof filter) => { setFilter(next); setPage(0) }

  return (
    <>
      <PageHeader title="Notes" description="Only you can see these." />
      <Card className="mb-6"><h2 className="mb-3 font-bold">New note</h2><NoteForm action={notesApi.create} /></Card>
      {/* The backend searches or filters by topic, not both at once. */}
      <form className="mb-4 flex flex-wrap items-end gap-3" role="search"
        onSubmit={(e) => { e.preventDefault(); apply({ keyword: draft.trim(), topicId: '' }) }}>
        <TextField label="Search notes" maxLength={100} value={draft} onChange={(e) => setDraft(e.target.value)} />
        <Button type="submit" variant="outline">Search</Button>
        <SelectField label="Filter by topic" value={filter.topicId}
          onChange={(e) => { setDraft(''); apply({ keyword: '', topicId: e.target.value }) }}>
          <option value="">All topics</option>
          {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </SelectField>
      </form>
      <Query query={notes}>{(result) => result.content.length === 0
        ? <EmptyState title="No notes found">{filter.keyword || filter.topicId ? 'Try a different search or topic.' : 'Add your first note.'}</EmptyState>
        : (
          <>
            <ul className="space-y-2">
              {result.content.map((n) => (
                <li key={n.id}>
                  <Card className="p-4">
                    <Link to={`/notes/${n.id}`} className="font-bold hover:underline">{n.title}</Link>
                    <p className="line-clamp-2 text-muted-foreground">{n.content}</p>
                  </Card>
                </li>
              ))}
            </ul>
            <Pagination page={page} totalPages={result.totalPages} onPage={setPage} />
          </>
        )}</Query>
    </>
  )
}
