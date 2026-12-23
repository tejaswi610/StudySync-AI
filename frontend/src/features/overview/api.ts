import { api } from '@/services/api/client'

export interface Health {
  status: string
  application: string
}

export const getHealth = async (signal?: AbortSignal) =>
  (await api.get<Health>('/api/health', { signal })).data
