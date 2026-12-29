import { ActionError } from '@/components/common/widgets'
import { Button } from '@/components/ui/button'
import { progressKeys } from '@/features/progress/api'
import { useAction } from '@/hooks/useAction'
import { academicApi } from './api'

export function EnrolButton({ subjectId }: { subjectId: string }) {
  const enrol = useAction(academicApi.enrol, ['my-subjects', ...progressKeys])
  return (
    <>
      <Button disabled={enrol.isPending} onClick={() => enrol.mutate(subjectId)}>{enrol.isPending ? 'Enrolling…' : 'Enrol'}</Button>
      <ActionError error={enrol.error} />
    </>
  )
}
