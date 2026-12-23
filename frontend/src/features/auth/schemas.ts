import { z } from 'zod'

// These mirror the backend DTO rules. The server still validates everything.
const email = z.string().trim().min(1, 'Enter your email address').max(255, 'Email is too long')
  .pipe(z.email('Enter a valid email address'))

const fitsBcrypt = (value: string) => new TextEncoder().encode(value).length <= 72

export const fullName = z.string().trim().min(1, 'Enter your full name').max(100, 'Use 100 characters or fewer')

export const loginSchema = z.object({
  email,
  password: z.string().max(72, 'Password is too long').refine((v) => v.trim() !== '', 'Enter your password'),
})

export const registerSchema = z.object({
  fullName,
  email,
  password: z.string().min(8, 'Use at least 8 characters').refine(fitsBcrypt, 'Password is too long')
    .refine((v) => v.trim() !== '', 'Password cannot be only spaces'),
})

export type LoginValues = z.infer<typeof loginSchema>
export type RegisterValues = z.infer<typeof registerSchema>
