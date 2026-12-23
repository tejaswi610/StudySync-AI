import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useLocation } from 'react-router'
import { TextField } from '@/components/common/TextField'
import { Button } from '@/components/ui/button'
import { toApiError } from '@/services/api/errors'
import { useAuth } from './AuthContext'
import { AuthShell } from './AuthShell'
import { applyServerError } from './formErrors'
import { registerSchema, type RegisterValues } from './schemas'

export function RegisterPage() {
  const { register: createAccount } = useAuth()
  const { state } = useLocation()
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } =
    useForm<RegisterValues>({ resolver: zodResolver(registerSchema), defaultValues: { fullName: '', email: '', password: '' } })

  const submit = handleSubmit(async (values) => {
    try {
      await createAccount(values)
    } catch (error) {
      const { status, message } = toApiError(error)
      if (status === 409) setError('email', { message })
      else applyServerError(error, ['fullName', 'email', 'password'], setError)
    }
  })

  return (
    <AuthShell title="Create your account">
      <form onSubmit={(e) => void submit(e)} noValidate className="space-y-4">
        {errors.root && <p role="alert" className="text-destructive">{errors.root.message}</p>}
        <TextField label="Full name" autoComplete="name" error={errors.fullName?.message} {...register('fullName')} />
        <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <TextField label="Password (at least 8 characters)" type="password" autoComplete="new-password" error={errors.password?.message} {...register('password')} />
        <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? 'Creating account…' : 'Create account'}</Button>
      </form>
      <p className="mt-4 text-sm">Already registered? <Link to="/login" state={state} className="font-semibold underline">Log in</Link></p>
    </AuthShell>
  )
}
