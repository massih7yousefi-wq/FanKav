import { axiosClient } from '@/shared/api/axiosClient'
import { normalizeList } from '@/shared/api/normalizeList'
import type {
  AddProjectMemberRequest,
  CreateProjectRequest,
  ProjectDto,
  ProjectMemberDto,
  UpdateProjectMemberRequest,
  UpdateProjectRequest,
} from '../types'

const roleToNumber = (role: string): number => {
  switch (role) {
    case 'Viewer': return 0
    case 'Member': return 1
    case 'Manager': return 2
    default: return 1
  }
}

export const projectsApi = {
  async list(categoryId?: string, search?: string): Promise<ProjectDto[]> {
    const { data } = await axiosClient.get('/api/projects', { params: { categoryId, search } })
    return normalizeList<ProjectDto>(data)
  },

  async getById(id: string): Promise<ProjectDto> {
    const { data } = await axiosClient.get<ProjectDto>(`/api/projects/${id}`)
    return data
  },

  async create(payload: CreateProjectRequest): Promise<ProjectDto> {
    const { data } = await axiosClient.post<ProjectDto>('/api/projects', payload)
    return data
  },

  async update(id: string, payload: UpdateProjectRequest): Promise<void> {
    await axiosClient.put(`/api/projects/${id}`, payload)
  },

  async remove(id: string): Promise<void> {
    await axiosClient.delete(`/api/projects/${id}`)
  },

  async listMembers(projectId: string): Promise<ProjectMemberDto[]> {
    const { data } = await axiosClient.get(`/api/projects/${projectId}/members`)
    return normalizeList<ProjectMemberDto>(data)
  },

  async addMember(projectId: string, payload: AddProjectMemberRequest): Promise<void> {
    await axiosClient.post(`/api/projects/${projectId}/members`, {
      userId: payload.userId,
      role: roleToNumber(payload.role),
    })
  },

  async updateMember(projectId: string, memberId: string, payload: UpdateProjectMemberRequest): Promise<void> {
    await axiosClient.put(
      `/api/projects/${projectId}/members/${memberId}`,
      roleToNumber(payload.role),
    )
  },

  async removeMember(projectId: string, memberId: string): Promise<void> {
    await axiosClient.delete(`/api/projects/${projectId}/members/${memberId}`)
  },
}
