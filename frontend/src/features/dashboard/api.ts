import { useQuery } from '@tanstack/react-query'
import { http } from '@/services/api/http'
import type { Dashboard } from '@/types/domain'

export const useDashboard = () =>
  useQuery({ queryKey: ['dashboard'], queryFn: ({ signal }) => http.get<Dashboard>('/api/dashboard', signal) })
