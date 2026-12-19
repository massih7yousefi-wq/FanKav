import { axiosClient } from '@/shared/api/axiosClient'
import { normalizeList } from '@/shared/api/normalizeList'
import type {
  CategoryDto,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from '../types'

export const categoriesApi = {
  async list(): Promise<CategoryDto[]> {
    const { data } = await axiosClient.get('/api/categories')
    return normalizeList<CategoryDto>(data)
  },

  async getById(id: string): Promise<CategoryDto> {
    const { data } = await axiosClient.get<CategoryDto>(`/api/categories/${id}`)
    return data
  },

  async create(payload: CreateCategoryRequest): Promise<CategoryDto> {
    const { data } = await axiosClient.post<CategoryDto>('/api/categories', payload)
    return data
  },

  async update(id: string, payload: UpdateCategoryRequest): Promise<void> {
    await axiosClient.put(`/api/categories/${id}`, payload)
  },

  async remove(id: string): Promise<void> {
    await axiosClient.delete(`/api/categories/${id}`)
  },
}
