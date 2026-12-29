import { useState } from 'react'
import { Link } from 'react-router'
import { SelectField } from '@/components/common/fields'
import { PageHeader } from '@/components/common/PageHeader'
import { Query } from '@/components/common/Query'
import { ConfirmButton, Pagination } from '@/components/common/widgets'
import { EmptyState } from '@/components/feedback/states'
import { Card } from '@/components/ui/card'
import { progressKeys } from '@/features/progress/api'
import { useAction } from '@/hooks/useAction'
import type { Subject } from '@/types/domain'
import { academicApi } from './api'
import { EnrolButton } from './EnrolButton'
import { useBranches, useCatalogue, useMySubjects } from './hooks'

function SubjectCard({ subject, enrolled }: { subject: Subject; enrolled: boolean }) {
  const leave = useAction(academicApi.unenrol, ['my-subjects', ...progressKeys])
  return (
    <li>
      <Card className="h-full">
        <Link to={`/subjects/${subject.id}`} className="font-bold hover:underline">{subject.name}</Link>
        <p className="mb-3 text-sm text-muted-foreground">{subject.code} · {subject.branchName}</p>
        {enrolled
          ? <ConfirmButton trigger="Unenrol" title={`Unenrol from ${subject.name}?`}
              description="Your progress is kept and returns if you enrol again." onConfirm={() => leave.mutateAsync(subject.id)} />
          : <EnrolButton subjectId={subject.id} />}
      </Card>
    </li>
  )
}

const grid = 'grid gap-4 sm:grid-cols-2'

export function SubjectsPage() {
  const [branchId, setBranchId] = useState('')
  const [page, setPage] = useState(0)
  const mine = useMySubjects()
  const branches = useBranches()
  const catalogue = useCatalogue(branchId, page)

  return (
    <>
      <PageHeader title="Subjects" description="Enrol in a subject to track its topics." />
      <h2 className="mb-3 text-xl font-bold">My subjects</h2>
      <Query query={mine}>{(list) => list.length === 0
        ? <EmptyState title="No subjects yet">Enrol from the list below.</EmptyState>
        : <ul className={grid}>{list.map((s) => <SubjectCard key={s.id} subject={s} enrolled />)}</ul>}</Query>

      <h2 className="mt-8 mb-3 text-xl font-bold">Available subjects</h2>
      <div className="mb-4 max-w-xs">
        <SelectField label="Branch" value={branchId} onChange={(e) => { setBranchId(e.target.value); setPage(0) }}>
          <option value="">All branches</option>
          {branches.data?.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </SelectField>
      </div>
      <Query query={catalogue}>{(result) => {
        const available = result.content.filter((s) => !mine.data?.some((m) => m.id === s.id))
        return (
          <>
            {available.length === 0
              ? <EmptyState title="Nothing to add here">There are no other subjects on this page.</EmptyState>
              : <ul className={grid}>{available.map((s) => <SubjectCard key={s.id} subject={s} enrolled={false} />)}</ul>}
            <Pagination page={page} totalPages={result.totalPages} onPage={setPage} />
          </>
        )
      }}</Query>
    </>
  )
}
