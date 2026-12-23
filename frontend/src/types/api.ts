/** Mirrors common.response.PageResponse. */
export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

/** Mirrors common.response.ErrorResponseBody. */
export interface ErrorResponseBody {
  timestamp: string
  status: number
  error: string
  message: string
  path: string
  validationErrors: Record<string, string>
}
