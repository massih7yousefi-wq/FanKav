import { axiosClient } from '@/shared/api/axiosClient'
import { normalizeList } from '@/shared/api/normalizeList'
import type {
  AddChecklistItemRequest,
  AddCommentRequest,
  ChangeTaskStatusRequest,
  CreateTaskRequest,
  PagedResult,
  ReorderTaskRequest,
  TaskActivityDto,
  TaskAttachmentDto,
  TaskChecklistItemDto,
  TaskCommentDto,
  TaskDetailDto,
  TaskFilterRequest,
  TaskListItemDto,
  ToggleChecklistItemRequest,
  UpdateCommentRequest,
  UpdateTaskRequest,
} from '../types'

export const tasksApi = {
  async list(params: {
    projectId?: string
    status?: number
    priority?: number
    assigneeId?: string
    search?: string
    overdueOnly?: boolean
    page?: number
    pageSize?: number
  }): Promise<TaskListItemDto[]> {
    const { data } = await axiosClient.get('/api/tasks', { params })
    return normalizeList<TaskListItemDto>(data)
  },

  async search(filter: TaskFilterRequest): Promise<PagedResult<TaskListItemDto>> {
    const { data } = await axiosClient.post('/api/tasks/search', filter)
    if (Array.isArray(data)) {
      return { items: data as TaskListItemDto[], total: (data as TaskListItemDto[]).length, page: filter.page ?? 1, pageSize: filter.pageSize ?? 0 }
    }
    const obj = data as { value?: TaskListItemDto[]; items?: TaskListItemDto[]; total?: number; count?: number; page?: number; pageSize?: number }
    const items = normalizeList<TaskListItemDto>(obj)
    return {
      items,
      total: obj.total ?? obj.count ?? items.length,
      page: obj.page ?? filter.page ?? 1,
      pageSize: obj.pageSize ?? filter.pageSize ?? items.length,
    }
  },

  async myTasks(filter?: TaskFilterRequest): Promise<TaskListItemDto[]> {
    const { data } = await axiosClient.post('/api/tasks/my-tasks', filter ?? {})
    return normalizeList<TaskListItemDto>(data)
  },

  async assignedToMe(filter?: TaskFilterRequest): Promise<TaskListItemDto[]> {
    const { data } = await axiosClient.post('/api/tasks/assigned-to-me', filter ?? {})
    return normalizeList<TaskListItemDto>(data)
  },

  async createdByMe(filter?: TaskFilterRequest): Promise<TaskListItemDto[]> {
    const { data } = await axiosClient.post('/api/tasks/created-by-me', filter ?? {})
    return normalizeList<TaskListItemDto>(data)
  },

  async overdue(filter?: TaskFilterRequest): Promise<TaskListItemDto[]> {
    const { data } = await axiosClient.post('/api/tasks/overdue', filter ?? {})
    return normalizeList<TaskListItemDto>(data)
  },

  async upcoming(filter?: TaskFilterRequest): Promise<TaskListItemDto[]> {
    const { data } = await axiosClient.post('/api/tasks/upcoming', filter ?? {})
    return normalizeList<TaskListItemDto>(data)
  },

  async getById(id: string): Promise<TaskDetailDto> {
    const { data } = await axiosClient.get<TaskDetailDto>(`/api/tasks/${id}`)
    return data
  },

  async create(payload: CreateTaskRequest): Promise<TaskDetailDto> {
    const { data } = await axiosClient.post<TaskDetailDto>('/api/tasks', payload)
    return data
  },

  async update(id: string, payload: UpdateTaskRequest): Promise<void> {
    await axiosClient.put(`/api/tasks/${id}`, payload)
  },

  async changeStatus(id: string, payload: ChangeTaskStatusRequest): Promise<void> {
    await axiosClient.patch(`/api/tasks/${id}/status`, payload)
  },

  async reorder(id: string, payload: ReorderTaskRequest): Promise<void> {
    await axiosClient.patch(`/api/tasks/${id}/reorder`, payload)
  },

  async remove(id: string): Promise<void> {
    await axiosClient.delete(`/api/tasks/${id}`)
  },

  async listChecklist(taskId: string): Promise<TaskChecklistItemDto[]> {
    const { data } = await axiosClient.get(`/api/tasks/${taskId}/checklist`)
    return normalizeList<TaskChecklistItemDto>(data)
  },

  async addChecklistItem(taskId: string, payload: AddChecklistItemRequest): Promise<TaskChecklistItemDto> {
    const { data } = await axiosClient.post<TaskChecklistItemDto>(`/api/tasks/${taskId}/checklist`, payload)
    return data
  },

  async toggleChecklistItem(taskId: string, itemId: string, payload: ToggleChecklistItemRequest): Promise<void> {
    await axiosClient.patch(`/api/tasks/${taskId}/checklist/${itemId}`, payload)
  },

  async removeChecklistItem(taskId: string, itemId: string): Promise<void> {
    await axiosClient.delete(`/api/tasks/${taskId}/checklist/${itemId}`)
  },

  async listComments(taskId: string): Promise<TaskCommentDto[]> {
    const { data } = await axiosClient.get(`/api/tasks/${taskId}/comments`)
    return normalizeList<TaskCommentDto>(data)
  },

  async addComment(taskId: string, payload: AddCommentRequest): Promise<TaskCommentDto> {
    const { data } = await axiosClient.post<TaskCommentDto>(`/api/tasks/${taskId}/comments`, payload)
    return data
  },

  async updateComment(taskId: string, commentId: string, payload: UpdateCommentRequest): Promise<void> {
    await axiosClient.put(`/api/tasks/${taskId}/comments/${commentId}`, payload)
  },

  async removeComment(taskId: string, commentId: string): Promise<void> {
    await axiosClient.delete(`/api/tasks/${taskId}/comments/${commentId}`)
  },

  async listAttachments(taskId: string): Promise<TaskAttachmentDto[]> {
    const { data } = await axiosClient.get(`/api/tasks/${taskId}/attachments`)
    return normalizeList<TaskAttachmentDto>(data)
  },

  async uploadAttachment(taskId: string, file: File): Promise<TaskAttachmentDto> {
    const form = new FormData()
    form.append('file', file)
    const { data } = await axiosClient.post<TaskAttachmentDto>(`/api/tasks/${taskId}/attachments`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },

  async removeAttachment(taskId: string, attachmentId: string): Promise<void> {
    await axiosClient.delete(`/api/tasks/${taskId}/attachments/${attachmentId}`)
  },

  async downloadAttachment(taskId: string, attachmentId: string): Promise<Blob> {
    const { data } = await axiosClient.get(`/api/tasks/${taskId}/attachments/${attachmentId}/download`, {
      responseType: 'blob',
    })
    return data
  },

  async listActivities(taskId: string, take = 50): Promise<TaskActivityDto[]> {
    const { data } = await axiosClient.get(`/api/tasks/${taskId}/activities`, { params: { take } })
    return normalizeList<TaskActivityDto>(data)
  },
}
