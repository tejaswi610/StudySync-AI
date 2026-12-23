import { api } from '@/services/api/client'
import type { LoginValues, RegisterValues } from './schemas'
import type { AuthResponse, User } from './types'

export const authService = {
  login: async (body: LoginValues) => (await api.post<AuthResponse>('/api/auth/login', body)).data,
  register: async (body: RegisterValues) => (await api.post<AuthResponse>('/api/auth/register', body)).data,
  me: async (signal?: AbortSignal) => (await api.get<User>('/api/auth/me', { signal })).data,
}
