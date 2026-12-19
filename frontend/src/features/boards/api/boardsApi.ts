import { axiosClient } from '@/shared/api/axiosClient'
import { normalizeList } from '@/shared/api/normalizeList'
import type { BoardDto, MoveTaskRequest } from '../types'

export const boardsApi = {
  async listByProject(projectId: string): Promise<BoardDto[]> {
    try {
      const { data } = await axiosClient.get(`/api/projects/${projectId}/boards`)
      return normalizeList<BoardDto>(data)
    } catch (e) {
      const err = e as { response?: { status?: number } }
      if (err.response?.status === 404) return []
      throw e
    }
  },

  async getById(boardId: string): Promise<BoardDto> {
    const { data } = await axiosClient.get<BoardDto>(`/api/boards/${boardId}`)
    return data
  },

  async create(projectId: string, payload: { name: string }): Promise<BoardDto> {
    const { data } = await axiosClient.post<BoardDto>(`/api/projects/${projectId}/boards`, payload)
    return data
  },

  async remove(boardId: string): Promise<void> {
    await axiosClient.delete(`/api/boards/${boardId}`)
  },

  async moveTask(boardId: string, payload: MoveTaskRequest): Promise<void> {
    await axiosClient.post(`/api/boards/${boardId}/move-task`, payload)
  },
}
