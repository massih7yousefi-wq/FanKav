import type { TaskPriority, TaskStatus } from '@/lib/enums'
import type { TaskAssigneeDto } from '@/features/tasks/types'

export interface GanttDependencyDto {
  id: string
  taskId: string
  taskTitle: string
  dependsOnTaskId: string
  dependsOnTaskTitle: string
  type: number
}

export interface GanttTaskDto {
  id: string
  title: string
  status: TaskStatus
  priority: TaskPriority
  startDate?: string | null
  dueDate?: string | null
  estimatedMinutes?: number | null
  actualMinutes?: number | null
  progressPercent: number
  parentTaskId?: string | null
  parentTaskTitle?: string | null
  boardColumnId?: string | null
  dependencies: GanttDependencyDto[]
  assignees: TaskAssigneeDto[]
}

export interface GanttResponseDto {
  projectId: string
  projectName: string
  projectStartDate?: string | null
  projectDueDate?: string | null
  viewStartDate: string
  viewEndDate: string
  tasks: GanttTaskDto[]
}
