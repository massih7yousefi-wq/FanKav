import { axiosClient } from '@/shared/api/axiosClient'

export interface UpdateProfileRequest {
  firstName: string
  lastName: string
  email: string
  phoneNumber?: string | null
}

export const profileApi = {
  async updateProfile(payload: UpdateProfileRequest): Promise<void> {
    await axiosClient.put('/api/users/profile', payload)
  },

  async uploadMyAvatar(file: File): Promise<string> {
    const form = new FormData()
    form.append('file', file)
    const { data } = await axiosClient.post<{ avatarUrl: string }>('/api/users/profile/avatar', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data.avatarUrl
  },

  async deleteMyAvatar(): Promise<void> {
    await axiosClient.delete('/api/users/profile/avatar')
  },
}
