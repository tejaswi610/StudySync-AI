import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useLocation } from 'react-router'
import { TextField } from '@/components/common/TextField'
import { Button } from '@/components/ui/button'
import { toApiError } from '@/services/api/errors'
import { useAuth } from './AuthContext'
import { AuthShell } from './AuthShell'
import { applyServerError } from './formErrors'
import { loginSchema, type LoginValues } from './schemas'

export function LoginPage() {
  const { login, notice } = useAuth()
  const { state } = useLocation()
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } =
    useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } })

  const submit = handleSubmit(async (values) => {
    try {
      await login(values)
    } catch (error) {
      if (toApiError(error).status === 401) setError('root', { message: 'Email or password is incorrect.' })
      else applyServerError(error, ['email', 'password'], setError)
    }
  })

  return (
    <AuthShell title="Log in">
      {notice === 'expired' && <p role="status" className="mb-3">Your session expired. Log in again.</p>}
      {notice === 'loggedOut' && <p role="status" className="mb-3">You are logged out.</p>}
      <form onSubmit={(e) => void submit(e)} noValidate className="space-y-4">
        {errors.root && <p role="alert" className="text-destructive">{errors.root.message}</p>}
        <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <TextField label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...register('password')} />
        <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? 'Logging in…' : 'Log in'}</Button>
      </form>
      <p className="mt-4 text-sm">New here? <Link to="/register" state={state} className="font-semibold underline">Create an account</Link></p>
    </AuthShell>
  )
}
