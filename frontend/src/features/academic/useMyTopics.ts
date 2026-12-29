import { useQueries } from '@tanstack/react-query'
import { academicApi } from './api'
import { useMySubjects } from './hooks'

/** Topics of every enrolled subject, for topic pickers. */
export function useMyTopics() {
  const subjects = useMySubjects()
  const results = useQueries({
    queries: (subjects.data ?? []).map((s) => ({
      queryKey: ['topics', s.id],
      queryFn: ({ signal }: { signal: AbortSignal }) => academicApi.topics(s.id, signal),
    })),
  })
  return {
    isPending: subjects.isPending || results.some((r) => r.isPending),
    topics: results.flatMap((r, i) => (r.data ?? []).map((t) => ({ id: t.id, name: `${subjects.data?.[i]?.name}: ${t.title}` }))),
  }
}
