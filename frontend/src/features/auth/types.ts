/** Mirrors the backend's user.Role, UserResponse and AuthResponse. */
export type Role = 'STUDENT' | 'ADMIN'

export interface User {
  id: string
  fullName: string
  email: string
  role: Role
  createdAt: string
}

export interface AuthResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
  user: User
}
