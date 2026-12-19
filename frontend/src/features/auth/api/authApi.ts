import { axiosClient } from '@/shared/api/axiosClient'
import type { AuthResponse, LoginRequest, UserInfo } from '../types'

export const authApi = {
  async login(payload: LoginRequest): Promise<AuthResponse> {
    const { data } = await axiosClient.post<AuthResponse>('/api/auth/login', payload)
    return data
  },

  async logout(refreshToken: string): Promise<void> {
    await axiosClient.post('/api/auth/logout', { refreshToken })
  },

  async me(): Promise<UserInfo> {
    const { data } = await axiosClient.get<UserInfo>('/api/users/profile')
    return data
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await axiosClient.post('/api/auth/change-password', { currentPassword, newPassword })
  },
}
