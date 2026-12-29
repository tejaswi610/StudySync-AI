import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { http } from '@/services/api/http'
import type { PageResponse } from '@/types/api'
import type { Note } from '@/types/domain'

export interface NoteInput { topicId: string | null; title: string; content: string }

export const notesApi = {
  create: (body: NoteInput) => http.post<Note>('/api/notes', body),
  update: (id: string, body: NoteInput) => http.put<Note>(`/api/notes/${id}`, body),
  remove: (id: string) => http.delete(`/api/notes/${id}`),
}

/** Lists, searches, or filters by topic, matching the three backend endpoints. */
export const useNotes = (keyword: string, topicId: string, page: number) =>
  useQuery({
    queryKey: ['notes', keyword, topicId, page],
    queryFn: ({ signal }) => http.get<PageResponse<Note>>(
      keyword ? '/api/notes/search' : topicId ? `/api/topics/${topicId}/notes` : '/api/notes',
      signal, { keyword: keyword || undefined, page, size: 10 }),
    placeholderData: keepPreviousData,
  })

export const useNote = (id: string) =>
  useQuery({ queryKey: ['note', id], queryFn: ({ signal }) => http.get<Note>(`/api/notes/${id}`, signal) })
