import { http } from '@/services/api/http'
import type { PageResponse } from '@/types/api'
import type { Branch, Subject, Topic } from '@/types/domain'

export interface BranchInput { name: string; code: string }
export interface SubjectInput { branchId: string; name: string; code: string }
export interface TopicInput { title: string; description: string; sequenceNumber: number }

export const academicApi = {
  branches: (signal?: AbortSignal) => http.get<Branch[]>('/api/branches', signal),
  createBranch: (body: BranchInput) => http.post<Branch>('/api/branches', body),
  updateBranch: (id: string, body: BranchInput) => http.put<Branch>(`/api/branches/${id}`, body),
  deleteBranch: (id: string) => http.delete(`/api/branches/${id}`),

  subjects: (page: number, signal?: AbortSignal) =>
    http.get<PageResponse<Subject>>('/api/subjects', signal, { page, size: 12 }),
  branchSubjects: (branchId: string, signal?: AbortSignal) =>
    http.get<Subject[]>(`/api/branches/${branchId}/subjects`, signal),
  subject: (id: string, signal?: AbortSignal) => http.get<Subject>(`/api/subjects/${id}`, signal),
  createSubject: (body: SubjectInput) => http.post<Subject>('/api/subjects', body),
  updateSubject: (id: string, body: SubjectInput) => http.put<Subject>(`/api/subjects/${id}`, body),
  deleteSubject: (id: string) => http.delete(`/api/subjects/${id}`),

  mySubjects: (signal?: AbortSignal) => http.get<Subject[]>('/api/me/subjects', signal),
  enrol: (id: string) => http.post<Subject>(`/api/me/subjects/${id}`),
  unenrol: (id: string) => http.delete(`/api/me/subjects/${id}`),

  topics: (subjectId: string, signal?: AbortSignal) => http.get<Topic[]>(`/api/subjects/${subjectId}/topics`, signal),
  topic: (id: string, signal?: AbortSignal) => http.get<Topic>(`/api/topics/${id}`, signal),
  createTopic: (subjectId: string, body: TopicInput) => http.post<Topic>(`/api/subjects/${subjectId}/topics`, body),
  updateTopic: (id: string, body: TopicInput) => http.put<Topic>(`/api/topics/${id}`, body),
  deleteTopic: (id: string) => http.delete(`/api/topics/${id}`),
  reorderTopics: (subjectId: string, orderedTopicIds: string[]) =>
    http.put<Topic[]>(`/api/subjects/${subjectId}/topics/order`, { orderedTopicIds }),
}
