import type { ComponentProps } from 'react'
import { SelectField } from '@/components/common/fields'

type Props = ComponentProps<'select'> & { topics: { id: string; name: string }[]; current?: string | null }

export function TopicSelect({ topics, current, ...props }: Props) {
  return (
    <SelectField label="Topic (optional)" {...props}>
      <option value="">No topic</option>
      {/* Keeps a link to a topic of a subject that is no longer enrolled. */}
      {current && !topics.some((t) => t.id === current) && <option value={current}>Current topic</option>}
      {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
    </SelectField>
  )
}
