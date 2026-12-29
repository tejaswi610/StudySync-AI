import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, type DefaultValues, type FieldPath, type FieldValues } from 'react-hook-form'
import type { z } from 'zod'
import { applyServerError } from '@/features/auth/formErrors'
import { useAction } from './useAction'

/** Validated form plus mutation: field errors, cache refresh and double-submit protection. */
export function useSubmitForm<T extends FieldValues>({ schema, defaults, action, invalidates, onSuccess, resetAfter }: {
  schema: z.ZodType<T, T>
  defaults: DefaultValues<T>
  action: (values: T) => Promise<unknown>
  invalidates: readonly string[]
  onSuccess?: () => void
  resetAfter?: boolean
}) {
  const form = useForm<T>({ resolver: zodResolver(schema), defaultValues: defaults })
  const mutation = useAction(action, invalidates, () => {
    if (resetAfter) form.reset()
    onSuccess?.()
  })
  const submit = form.handleSubmit(async (values) => {
    try {
      await mutation.mutateAsync(values)
    } catch (error) {
      applyServerError<T>(error, Object.keys(defaults) as FieldPath<T>[], form.setError)
    }
  })
  return {
    register: form.register,
    errors: form.formState.errors,
    busy: form.formState.isSubmitting,
    saved: mutation.isSuccess,
    onSubmit: (event: React.FormEvent) => void submit(event),
  }
}
