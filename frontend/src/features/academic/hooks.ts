import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { academicApi } from './api'

export const useBranches = () =>
  useQuery({ queryKey: ['branches'], queryFn: ({ signal }) => academicApi.branches(signal) })

/** All subjects (paged), or every subject of one branch (not paged by the backend). */
export const useCatalogue = (branchId: string, page: number) =>
  useQuery({
    queryKey: ['subjects', branchId, page],
    queryFn: async ({ signal }) => branchId
      ? { content: await academicApi.branchSubjects(branchId, signal), page: 0, totalPages: 1 }
      : academicApi.subjects(page, signal),
    placeholderData: keepPreviousData,
  })

export const useSubject = (id: string) =>
  useQuery({ queryKey: ['subject', id], queryFn: ({ signal }) => academicApi.subject(id, signal) })
export const useMySubjects = () =>
  useQuery({ queryKey: ['my-subjects'], queryFn: ({ signal }) => academicApi.mySubjects(signal) })
export const useTopics = (subjectId: string) =>
  useQuery({ queryKey: ['topics', subjectId], queryFn: ({ signal }) => academicApi.topics(subjectId, signal), enabled: subjectId !== '' })
export const useTopic = (id: string) =>
  useQuery({ queryKey: ['topic', id], queryFn: ({ signal }) => academicApi.topic(id, signal) })
