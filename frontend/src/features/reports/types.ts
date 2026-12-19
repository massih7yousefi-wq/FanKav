import type { TaskPriority, TaskStatus } from '@/lib/enums'

export interface OverallReportProjectDto {
  projectId: string
  projectName: string
  totalTasks: number
  doneTasks: number
  completionPercent: number
}

export interface OverallReportDto {
  totalProjects: number
  totalTasks: number
  totalUsers: number
  overdueTasks: number
  dueThisWeek: number
  projects: OverallReportProjectDto[]
}

export interface ProjectReportMemberPerformanceDto {
  userId: string
  fullName: string
  avatarUrl?: string | null
  assignedTasks: number
  completedTasks: number
  completionPercent: number
}

export interface ProjectReportUpcomingTaskDto {
  taskId: string
  title: string
  dueDate?: string | null
  status: TaskStatus
  priority: TaskPriority
  assigneeNames?: string | null
}

export interface ProjectReportDto {
  projectId: string
  projectName: string
  totalTasks: number
  doneTasks: number
  inProgressTasks: number
  overdueTasks: number
  blockedTasks: number
  completionPercent: number
  byStatus: { status: TaskStatus; count: number }[]
  byPriority: { priority: TaskPriority; count: number }[]
  memberPerformance: ProjectReportMemberPerformanceDto[]
  completionTrend: { date: string; completed: number; created: number }[]
  upcomingTasks: ProjectReportUpcomingTaskDto[]
}
