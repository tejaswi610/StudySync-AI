import { useQuery } from '@tanstack/react-query'
import { http } from '@/services/api/http'
import type { PageResponse } from '@/types/api'
import type { Progress, ProgressStatus, ProgressSummary } from '@/types/domain'

export interface ProgressInput { status: ProgressStatus; masteryScore: number; nextReviewAt: string | null }

export const progressApi = {
  /** The backend has no per-subject query, so read every page (100 rows each). */
  all: async (signal?: AbortSignal) => {
    const rows: Progress[] = []
    for (let page = 0, pages = 1; page < pages; page++) {
      const result = await http.get<PageResponse<Progress>>('/api/me/progress', signal, { page, size: 100 })
      rows.push(...result.content)
      pages = result.totalPages
    }
    return rows
  },
  summary: (signal?: AbortSignal) => http.get<ProgressSummary>('/api/me/progress/summary', signal),
  weak: (signal?: AbortSignal) => http.get<Progress[]>('/api/me/progress/weak', signal),
  revision: (signal?: AbortSignal) => http.get<Progress[]>('/api/me/progress/revision', signal),
  one: (topicId: string, signal?: AbortSignal) => http.get<Progress>(`/api/me/progress/${topicId}`, signal),
  update: (topicId: string, body: ProgressInput) => http.put<Progress>(`/api/me/progress/${topicId}`, body),
  complete: (topicId: string) => http.patch<Progress>(`/api/me/progress/${topicId}/complete`),
}

export const useAllProgress = () =>
  useQuery({ queryKey: ['progress', 'all'], queryFn: ({ signal }) => progressApi.all(signal) })

/** Query groups that change whenever progress or enrolment changes. */
export const progressKeys = ['progress', 'dashboard'] as const
