import { useQuery } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { SelectField } from '@/components/common/fields'
import { PageHeader } from '@/components/common/PageHeader'
import { Query } from '@/components/common/Query'
import { ActionError, ConfirmButton } from '@/components/common/widgets'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { academicApi } from '@/features/academic/api'
import { useBranches, useTopics } from '@/features/academic/hooks'
import { academicKeys } from '@/features/academic/keys'
import { useAction } from '@/hooks/useAction'
import { BranchForm, SubjectForm, TopicForm } from './forms'

/** One catalogue row: name, edit toggle and confirmed delete. */
function Row({ name, onDelete, children, extra }: {
  name: string; onDelete: () => Promise<unknown>; children: (done: () => void) => ReactNode; extra?: ReactNode
}) {
  const [editing, setEditing] = useState(false)
  return (
    <li className="border-t border-border py-2">
      <div className="flex flex-wrap items-center gap-1">
        <span className="mr-auto font-semibold">{name}</span>
        {extra}
        <Button variant="ghost" aria-label={`Edit ${name}`} onClick={() => setEditing(!editing)}>{editing ? 'Close' : 'Edit'}</Button>
        <ConfirmButton trigger="Delete" title={`Delete ${name}?`} description="The server refuses if anything depends on it." onConfirm={onDelete} />
      </div>
      {editing && children(() => setEditing(false))}
    </li>
  )
}

function Topics({ subjectId }: { subjectId: string }) {
  const topics = useTopics(subjectId)
  const remove = useAction(academicApi.deleteTopic, academicKeys)
  const reorder = useAction((ids: string[]) => academicApi.reorderTopics(subjectId, ids), academicKeys)
  return (
    <Card className="space-y-3">
      <h2 className="text-xl font-bold">Topics</h2>
      <ActionError error={reorder.error} />
      <Query query={topics}>{(list) => {
        const move = (from: number, to: number) => {
          const ids = list.map((t) => t.id)
          ids.splice(to, 0, ...ids.splice(from, 1))
          reorder.mutate(ids)
        }
        const next = Math.max(0, ...list.map((t) => t.sequenceNumber)) + 1
        return (
          <>
            <ul>{list.map((t, i) => (
              <Row key={t.id} name={t.title} onDelete={() => remove.mutateAsync(t.id)} extra={(
                <>
                  <Button variant="ghost" aria-label={`Move ${t.title} up`} disabled={i === 0 || reorder.isPending} onClick={() => move(i, i - 1)}>↑</Button>
                  <Button variant="ghost" aria-label={`Move ${t.title} down`} disabled={i === list.length - 1 || reorder.isPending} onClick={() => move(i, i + 1)}>↓</Button>
                </>
              )}>
                {(done) => <TopicForm initial={{ title: t.title, description: t.description ?? '', sequenceNumber: t.sequenceNumber }}
                  action={(v) => academicApi.updateTopic(t.id, v)} submitLabel="Save topic" onSaved={done} />}
              </Row>
            ))}</ul>
            <TopicForm key={`${subjectId}-${next}`} initial={{ title: '', description: '', sequenceNumber: next }}
              action={(v) => academicApi.createTopic(subjectId, v)} submitLabel="Add topic" />
          </>
        )
      }}</Query>
    </Card>
  )
}

export function AdminPage() {
  const [branchChoice, setBranch] = useState('')
  const [subjectChoice, setSubject] = useState('')
  const branches = useBranches()
  const branchId = branches.data?.find((b) => b.id === branchChoice)?.id ?? branches.data?.[0]?.id ?? ''
  const subjects = useQuery({ queryKey: ['subjects', 'admin', branchId],
    queryFn: ({ signal }) => academicApi.branchSubjects(branchId, signal), enabled: branchId !== '' })
  const subjectId = subjects.data?.find((s) => s.id === subjectChoice)?.id ?? subjects.data?.[0]?.id ?? ''
  const removeBranch = useAction(academicApi.deleteBranch, academicKeys)
  const removeSubject = useAction(academicApi.deleteSubject, academicKeys)

  return (
    <>
      <PageHeader title="Academic setup" description="Manage branches, subjects and topics." />
      <Query query={branches}>{(list) => (
        <div className="space-y-4">
          <Card className="space-y-3">
            <h2 className="text-xl font-bold">Branches</h2>
            <ul>{list.map((b) => (
              <Row key={b.id} name={b.name} onDelete={() => removeBranch.mutateAsync(b.id)}>
                {(done) => <BranchForm initial={b} action={(v) => academicApi.updateBranch(b.id, v)} submitLabel="Save branch" onSaved={done} />}
              </Row>
            ))}</ul>
            <BranchForm action={academicApi.createBranch} submitLabel="Add branch" />
          </Card>
          {branchId && (
            <Card className="space-y-3">
              <h2 className="text-xl font-bold">Subjects</h2>
              <SelectField label="Show subjects of" value={branchId} onChange={(e) => setBranch(e.target.value)}>
                {list.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </SelectField>
              <Query query={subjects}>{(rows) => (
                <ul>{rows.map((s) => (
                  <Row key={s.id} name={s.name} onDelete={() => removeSubject.mutateAsync(s.id)}>
                    {(done) => <SubjectForm initial={{ branchId: s.branchId, name: s.name, code: s.code }} branches={list}
                      action={(v) => academicApi.updateSubject(s.id, v)} submitLabel="Save subject" onSaved={done} />}
                  </Row>
                ))}</ul>
              )}</Query>
              <SubjectForm key={branchId} initial={{ branchId, name: '', code: '' }} branches={list}
                action={academicApi.createSubject} submitLabel="Add subject" />
            </Card>
          )}
          {subjectId && (
            <>
              <SelectField label="Show topics of" value={subjectId} onChange={(e) => setSubject(e.target.value)}>
                {subjects.data?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </SelectField>
              <Topics key={subjectId} subjectId={subjectId} />
            </>
          )}
        </div>
      )}</Query>
    </>
  )
}
