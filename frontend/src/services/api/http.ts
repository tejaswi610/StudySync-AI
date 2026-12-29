import { api } from './client'

/** Small typed wrappers so feature API files stay declarative. All use the one Axios client. */
export const http = {
  get: async <T>(url: string, signal?: AbortSignal, params?: object) => (await api.get<T>(url, { signal, params })).data,
  post: async <T>(url: string, body?: object) => (await api.post<T>(url, body)).data,
  put: async <T>(url: string, body: object) => (await api.put<T>(url, body)).data,
  patch: async <T>(url: string, body?: object) => (await api.patch<T>(url, body)).data,
  delete: async (url: string) => { await api.delete(url) },
}
