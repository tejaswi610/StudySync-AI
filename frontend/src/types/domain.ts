/** Mirrors the backend response DTOs. Request types sit next to their API functions. */
export interface Branch { id: string; name: string; code: string }
export interface Subject { id: string; name: string; code: string; branchId: string; branchName: string }
export interface Topic { id: string; subjectId: string; title: string; description: string | null; sequenceNumber: number }

export const progressStatuses = ['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED'] as const
export type ProgressStatus = (typeof progressStatuses)[number]
export interface Progress {
  topicId: string; topicTitle: string; subjectId: string; status: ProgressStatus; masteryScore: number
  lastStudiedAt: string | null; nextReviewAt: string | null; updatedAt: string
}
export interface ProgressSummary {
  totalTopics: number; completedTopics: number; inProgressTopics: number; notStartedTopics: number
  averageMastery: number; completionPercentage: number
}
export interface Note {
  id: string; topicId: string | null; title: string; content: string; createdAt: string; updatedAt: string
}
export const planStatuses = ['ACTIVE', 'COMPLETED', 'PAUSED'] as const
export type PlanStatus = (typeof planStatuses)[number]
export interface StudyPlan {
  id: string; title: string; startDate: string; endDate: string; status: PlanStatus; createdAt: string
}
export const taskStatuses = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'SKIPPED'] as const
export type TaskStatus = (typeof taskStatuses)[number]
export interface StudyTask {
  id: string; studyPlanId: string; topicId: string | null; title: string; description: string | null
  scheduledDate: string; estimatedMinutes: number; status: TaskStatus
}
export interface Dashboard extends ProgressSummary {
  user: import('@/features/auth/types').User
  selectedSubjects: number
  weakTopics: Progress[]; revisionDue: Progress[]; todaysTasks: StudyTask[]; upcomingTasks: StudyTask[]
}
