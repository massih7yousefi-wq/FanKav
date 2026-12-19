import { axiosClient } from '@/shared/api/axiosClient'
import type { CreateUserRequest, UpdateUserRequest, UserListItem } from '../types'

export const usersApi = {
  async list(search?: string, page = 1, pageSize = 20): Promise<UserListItem[]> {
    const { data } = await axiosClient.get<UserListItem[]>('/api/users', {
      params: { search, page, pageSize },
    })
    return data
  },

  async getById(id: string): Promise<UserListItem> {
    const { data } = await axiosClient.get<UserListItem>(`/api/users/${id}`)
    return data
  },

  async create(payload: CreateUserRequest): Promise<UserListItem> {
    const { data } = await axiosClient.post<UserListItem>('/api/users', payload)
    return data
  },

  async update(id: string, payload: UpdateUserRequest): Promise<void> {
    await axiosClient.put(`/api/users/${id}`, payload)
  },

  async remove(id: string): Promise<void> {
    await axiosClient.delete(`/api/users/${id}`)
  },

  async uploadAvatar(id: string, file: File): Promise<string> {
    const form = new FormData()
    form.append('file', file)
    const { data } = await axiosClient.post<{ avatarUrl: string }>(`/api/users/${id}/avatar`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data.avatarUrl
  },

  async deleteAvatar(id: string): Promise<void> {
    await axiosClient.delete(`/api/users/${id}/avatar`)
  },
}
