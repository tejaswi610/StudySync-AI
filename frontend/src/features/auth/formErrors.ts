import type { FieldPath, FieldValues, UseFormSetError } from 'react-hook-form'
import { toApiError } from '@/services/api/errors'

/** Puts server validation messages on their fields, and anything else above the form. */
export function applyServerError<T extends FieldValues>(
  error: unknown, fields: readonly FieldPath<T>[], setError: UseFormSetError<T>,
) {
  const { status, message, fieldErrors } = toApiError(error)
  const matched = fields.filter((field) => fieldErrors[field])
  matched.forEach((field) => setError(field, { message: fieldErrors[field] }))
  if (matched.length === 0) {
    setError('root', { message: status !== null && status >= 500 ? 'The server had a problem. Try again.' : message })
  }
}
