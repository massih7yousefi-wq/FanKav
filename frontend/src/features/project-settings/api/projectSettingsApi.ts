import { axiosClient } from '@/shared/api/axiosClient'
import type {
  ApplyTemplateRequest,
  CreateCustomFieldRequest,
  CreateStatusDefinitionRequest,
  CreateTaskTemplateRequest,
  CsvImportResultDto,
  CustomFieldDefinitionDto,
  StatusDefinitionDto,
  TaskTemplateDto,
} from '../types'

export const projectSettingsApi = {
  // Custom Statuses
  async listStatuses(projectId: string): Promise<StatusDefinitionDto[]> {
    const { data } = await axiosClient.get<StatusDefinitionDto[]>(`/api/projects/${projectId}/status-definitions`)
    return data
  },
  async createStatus(projectId: string, payload: CreateStatusDefinitionRequest): Promise<StatusDefinitionDto> {
    const { data } = await axiosClient.post<StatusDefinitionDto>(`/api/projects/${projectId}/status-definitions`, payload)
    return data
  },
  async updateStatus(projectId: string, id: string, payload: CreateStatusDefinitionRequest): Promise<void> {
    await axiosClient.put(`/api/projects/${projectId}/status-definitions/${id}`, payload)
  },
  async removeStatus(projectId: string, id: string): Promise<void> {
    await axiosClient.delete(`/api/projects/${projectId}/status-definitions/${id}`)
  },

  // Custom Fields
  async listCustomFields(projectId: string): Promise<CustomFieldDefinitionDto[]> {
    const { data } = await axiosClient.get<CustomFieldDefinitionDto[]>(`/api/projects/${projectId}/custom-fields`)
    return data
  },
  async createCustomField(projectId: string, payload: CreateCustomFieldRequest): Promise<CustomFieldDefinitionDto> {
    const { data } = await axiosClient.post<CustomFieldDefinitionDto>(`/api/projects/${projectId}/custom-fields`, payload)
    return data
  },
  async updateCustomField(projectId: string, id: string, payload: CreateCustomFieldRequest): Promise<void> {
    await axiosClient.put(`/api/projects/${projectId}/custom-fields/${id}`, payload)
  },
  async removeCustomField(projectId: string, id: string): Promise<void> {
    await axiosClient.delete(`/api/projects/${projectId}/custom-fields/${id}`)
  },

  // Templates
  async listTemplates(projectId: string): Promise<TaskTemplateDto[]> {
    const { data } = await axiosClient.get<TaskTemplateDto[]>(`/api/projects/${projectId}/templates`)
    return data
  },
  async createTemplate(projectId: string, payload: CreateTaskTemplateRequest): Promise<TaskTemplateDto> {
    const { data } = await axiosClient.post<TaskTemplateDto>(`/api/projects/${projectId}/templates`, payload)
    return data
  },
  async removeTemplate(projectId: string, id: string): Promise<void> {
    await axiosClient.delete(`/api/projects/${projectId}/templates/${id}`)
  },
  async applyTemplate(templateId: string, payload: ApplyTemplateRequest): Promise<{ taskId: string }> {
    const { data } = await axiosClient.post<{ taskId: string }>(`/api/templates/${templateId}/apply`, payload)
    return data
  },

  // Import/Export
  async exportTasks(projectId: string): Promise<Blob> {
    const { data } = await axiosClient.get(`/api/projects/${projectId}/tasks/export`, { responseType: 'blob' })
    return data
  },
  async importTasks(projectId: string, file: File): Promise<CsvImportResultDto> {
    const form = new FormData()
    form.append('file', file)
    const { data } = await axiosClient.post<CsvImportResultDto>(`/api/projects/${projectId}/tasks/import`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },
}
