import { useQuery } from '@tanstack/react-query'
import { http } from '@/services/api/http'
import type { PlanStatus, StudyPlan, StudyTask, TaskStatus } from '@/types/domain'

export interface PlanInput { title: string; startDate: string; endDate: string }
export interface TaskInput {
  topicId: string | null; title: string; description: string; scheduledDate: string; estimatedMinutes: number
}

export const plansApi = {
  create: (body: PlanInput) => http.post<StudyPlan>('/api/study-plans', body),
  update: (id: string, body: PlanInput) => http.put<StudyPlan>(`/api/study-plans/${id}`, body),
  setStatus: (id: string, status: PlanStatus) => http.patch<StudyPlan>(`/api/study-plans/${id}/status`, { status }),
  remove: (id: string) => http.delete(`/api/study-plans/${id}`),
  createTask: (planId: string, body: TaskInput) => http.post<StudyTask>(`/api/study-plans/${planId}/tasks`, body),
  updateTask: (id: string, body: TaskInput) => http.put<StudyTask>(`/api/tasks/${id}`, body),
  setTaskStatus: (id: string, status: TaskStatus) => http.patch<StudyTask>(`/api/tasks/${id}/status`, { status }),
  removeTask: (id: string) => http.delete(`/api/tasks/${id}`),
}

export const usePlans = () =>
  useQuery({ queryKey: ['plans'], queryFn: ({ signal }) => http.get<StudyPlan[]>('/api/study-plans', signal) })
export const usePlan = (id: string) =>
  useQuery({ queryKey: ['plan', id], queryFn: ({ signal }) => http.get<StudyPlan>(`/api/study-plans/${id}`, signal) })
export const usePlanTasks = (id: string) =>
  useQuery({ queryKey: ['tasks', id], queryFn: ({ signal }) => http.get<StudyTask[]>(`/api/study-plans/${id}/tasks`, signal) })
export const useDueTasks = (kind: 'today' | 'upcoming' | 'overdue') =>
  useQuery({ queryKey: ['tasks', kind], queryFn: ({ signal }) => http.get<StudyTask[]>(`/api/tasks/${kind}`, signal) })
