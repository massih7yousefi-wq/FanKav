import type { ProjectRole } from '@/lib/enums'

export interface ProjectDto {
  id: string
  name: string
  description?: string | null
  color?: string | null
  categoryId: string
  categoryName: string
  startDate?: string | null
  dueDate?: string | null
  createdById: string
  createdByName: string
  createdAt: string
  isPrivate: boolean
  memberCount: number
  taskCount: number
}

export interface ProjectMemberDto {
  id: string
  userId: string
  userFullName: string
  userEmail: string
  avatarUrl?: string | null
  role: ProjectRole
  joinedAt: string
}

export interface CreateProjectRequest {
  name: string
  description?: string | null
  color?: string | null
  categoryId: string
  startDate?: string | null
  dueDate?: string | null
  isPrivate?: boolean
}

export type UpdateProjectRequest = CreateProjectRequest

export interface AddProjectMemberRequest {
  userId: string
  role: ProjectRole
}

export interface UpdateProjectMemberRequest {
  role: ProjectRole
}
