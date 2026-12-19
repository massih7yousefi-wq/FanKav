import type { TaskPriority, TaskStatus } from '@/lib/enums'
import type { TaskAssigneeDto } from '@/features/tasks/types'

export type CalendarView = 'Daily' | 'Weekly' | 'Monthly'

export interface CalendarEventDto {
  taskId: string
  title: string
  status: TaskStatus
  priority: TaskPriority
  startDate?: string | null
  dueDate?: string | null
  projectId: string
  projectName: string
  assignees: TaskAssigneeDto[]
  isOverdue: boolean
}

export interface CalendarDayDto {
  date: string
  events: CalendarEventDto[]
}

export interface CalendarResponseDto {
  view: CalendarView
  from: string
  to: string
  days: CalendarDayDto[]
}

export interface CalendarQuery {
  view: CalendarView
  anchor: string // ISO date
  projectId?: string
  assigneeId?: string
  statuses?: string
}
