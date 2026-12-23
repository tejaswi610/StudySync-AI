import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { TextField } from '@/components/common/TextField'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { applyServerError } from '@/features/auth/formErrors'
import { fullName } from '@/features/auth/schemas'
import type { User } from '@/features/auth/types'
import { profileApi } from './api'

const schema = z.object({ fullName })
type Values = z.infer<typeof schema>

export function ProfileForm({ user }: { user: User }) {
  const client = useQueryClient()
  const { register, handleSubmit, setError, formState: { errors, isDirty } } =
    useForm<Values>({ resolver: zodResolver(schema), values: { fullName: user.fullName } })

  const save = useMutation({
    mutationFn: profileApi.update,
    onSuccess: (updated) => {
      client.setQueryData(['profile'], updated)
      client.setQueryData(['auth', 'me'], updated)
    },
    onError: (error) => applyServerError<Values>(error, ['fullName'], setError),
  })

  return (
    <Card className="max-w-lg">
      <form onSubmit={(e) => void handleSubmit((values) => save.mutate(values))(e)} noValidate className="space-y-4">
        {errors.root && <p role="alert" className="text-destructive">{errors.root.message}</p>}
        <TextField label="Full name" autoComplete="name" error={errors.fullName?.message} {...register('fullName')} />
        <TextField label="Email" value={user.email} readOnly />
        <TextField label="Role" value={user.role} readOnly />
        <TextField label="Member since" value={new Date(user.createdAt).toLocaleDateString()} readOnly />
        <Button type="submit" disabled={save.isPending || !isDirty}>{save.isPending ? 'Saving…' : 'Save changes'}</Button>
        {save.isSuccess && !isDirty && <p role="status">Changes saved.</p>}
      </form>
    </Card>
  )
}
