import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  timeout: 15_000,
})

// Kept in memory only: never written to browser storage.
let accessToken: string | null = null
let onSessionExpired: () => void = () => {}
let onForbidden: () => void = () => {}

export function setAccessToken(token: string | null) {
  accessToken = token
}

export function setSessionExpiredHandler(handler: () => void) {
  onSessionExpired = handler
}

export function setForbiddenHandler(handler: () => void) {
  onForbidden = handler
}

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.set('Authorization', `Bearer ${accessToken}`)
  return config
})

api.interceptors.response.use(undefined, (error: unknown) => {
  // A 401 ends the session only if it answers the token still in use.
  // A failed login (no token) or a late reply for an old token must not.
  if (axios.isAxiosError(error) && error.response?.status === 401 && accessToken
      && error.config?.headers.Authorization === `Bearer ${accessToken}`) {
    accessToken = null
    onSessionExpired()
  }
  // A 403 keeps the session; the role may have changed, so let the app re-read it.
  if (axios.isAxiosError(error) && error.response?.status === 403 && accessToken) onForbidden()
  return Promise.reject(error)
})
