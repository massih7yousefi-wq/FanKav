export type Role = 'Admin' | 'Colleague'

export interface UserInfo {
  id: string
  email: string
  fullName: string
  avatarUrl?: string | null
  phoneNumber?: string | null
  roles: Role[]
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  accessTokenExpiresAt: string
  user: UserInfo
}

export interface LoginRequest {
  email: string
  password: string
}
