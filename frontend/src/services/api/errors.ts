import axios from 'axios'
import type { ErrorResponseBody } from '@/types/api'

export interface ApiError {
  status: number | null
  message: string
  fieldErrors: Record<string, string>
}

export function toApiError(error: unknown): ApiError {
  if (axios.isAxiosError<Partial<ErrorResponseBody>>(error)) {
    const { response } = error
    if (!response) {
      return { status: null, message: 'Cannot reach the server. Check that the backend is running.', fieldErrors: {} }
    }
    return {
      status: response.status,
      message: response.data?.message ?? 'The request failed.',
      fieldErrors: response.data?.validationErrors ?? {},
    }
  }
  return { status: null, message: 'Something went wrong.', fieldErrors: {} }
}
