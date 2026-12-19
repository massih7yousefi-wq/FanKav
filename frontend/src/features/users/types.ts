import type { Role } from '@/features/auth/types'

export interface UserListItem {
  id: string
  email: string
  fullName: string
  avatarUrl?: string | null
  phoneNumber?: string | null
  roles: Role[]
  createdAt: string
  lastLoginAt?: string | null
}

export interface CreateUserRequest {
  email: string
  password: string
  firstName: string
  lastName: string
  role: Role
  phoneNumber?: string | null
}

export interface UpdateUserRequest {
  firstName: string
  lastName: string
  email: string
  phoneNumber?: string | null
  role: Role
  newPassword?: string | null
}
