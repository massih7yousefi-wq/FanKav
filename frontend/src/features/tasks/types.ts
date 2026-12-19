import type { TaskPriority, TaskStatus } from '@/lib/enums'

export interface TaskAssigneeDto {
  userId: string
  fullName: string
  avatarUrl?: string | null
}

export interface TaskLabelDto {
  id?: string
  name: string
  color?: string | null
}

export interface TaskListItemDto {
  id: string
  title: string
  description?: string | null
  projectId: string
  projectName: string
  status: TaskStatus
  priority: TaskPriority
  startDate?: string | null
  dueDate?: string | null
  assignees: TaskAssigneeDto[]
  labels: TaskLabelDto[]
  checklistTotal: number
  checklistDone: number
  createdAt: string
  updatedAt: string
}

export interface TaskChecklistItemDto {
  id: string
  text: string
  isDone: boolean
  order: number
}

export interface TaskCommentDto {
  id: string
  authorId: string
  authorName: string
  authorAvatar?: string | null
  body: string
  parentCommentId?: string | null
  createdAt: string
  updatedAt?: string | null
  replies: TaskCommentDto[]
}

export interface TaskAttachmentDto {
  id: string
  fileName: string
  filePath: string
  fileSizeBytes: number
  contentType: string
  uploadedByName: string
  uploadedAt: string
}

export interface TaskActivityDto {
  id: string
  userId: string
  userName: string
  action: number
  oldValue?: string | null
  newValue?: string | null
  createdAt: string
}

export interface TaskSubtaskDto {
  id: string
  title: string
  description?: string | null
  status: TaskStatus
  priority: TaskPriority
  dueDate?: string | null
  assignees: TaskAssigneeDto[]
  checklistTotal: number
  checklistDone: number
  order: number
  createdAt: string
}

export interface TaskDetailDto extends TaskListItemDto {
  boardColumnId?: string | null
  reporterId: string
  reporterName: string
  reminderAt?: string | null
  estimatedMinutes?: number | null
  actualMinutes?: number | null
  parentTaskId?: string | null
  parentTaskTitle?: string | null
  checklistItems: TaskChecklistItemDto[]
  comments: TaskCommentDto[]
  attachments: TaskAttachmentDto[]
  activities: TaskActivityDto[]
  subtasks: TaskSubtaskDto[]
}

export interface TaskLabelInput {
  name: string
  color?: string | null
}

export interface TaskChecklistInput {
  text: string
}

export interface CreateTaskRequest {
  title: string
  description?: string | null
  projectId: string
  boardColumnId?: string | null
  status: TaskStatus
  priority: TaskPriority
  assigneeIds: string[]
  startDate?: string | null
  dueDate?: string | null
  reminderAt?: string | null
  estimatedMinutes?: number | null
  labels: TaskLabelInput[]
  parentTaskId?: string | null
  checklistItems: TaskChecklistInput[]
}

export interface UpdateTaskRequest {
  title: string
  description?: string | null
  boardColumnId?: string | null
  status: TaskStatus
  priority: TaskPriority
  assigneeIds: string[]
  startDate?: string | null
  dueDate?: string | null
  reminderAt?: string | null
  estimatedMinutes?: number | null
  actualMinutes?: number | null
  labels: TaskLabelInput[]
  parentTaskId?: string | null
}

export interface ChangeTaskStatusRequest {
  status: TaskStatus
  boardColumnId?: string | null
}

export interface ReorderTaskRequest {
  newOrder: number
}

export interface TaskFilterRequest {
  projectId?: string
  projectIds?: string[]
  status?: TaskStatus
  statuses?: TaskStatus[]
  priority?: TaskPriority
  priorities?: TaskPriority[]
  assigneeId?: string
  assigneeIds?: string[]
  reporterId?: string
  search?: string
  labels?: string[]
  dueDateFrom?: string
  dueDateTo?: string
  startDateFrom?: string
  startDateTo?: string
  overdueOnly?: boolean
  upcomingOnly?: boolean
  completedOnly?: boolean
  unassignedOnly?: boolean
  createdByMe?: boolean
  assignedToMe?: boolean
  parentTaskId?: string
  rootTasksOnly?: boolean
  sortBy?: number
  page?: number
  pageSize?: number
}

export interface PagedResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export interface AddChecklistItemRequest { text: string }
export interface ToggleChecklistItemRequest { isDone: boolean }
export interface AddCommentRequest { body: string; parentCommentId?: string | null }
export interface UpdateCommentRequest { body: string }

export interface TaskActivityTypeMeta {
  label: string
  icon: string
}
