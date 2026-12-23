import type { User } from '@/features/auth/types'
import { api } from '@/services/api/client'

export const profileApi = {
  get: async (signal?: AbortSignal) => (await api.get<User>('/api/users/me', { signal })).data,
  update: async (body: { fullName: string }) => (await api.patch<User>('/api/users/me', body)).data,
}
