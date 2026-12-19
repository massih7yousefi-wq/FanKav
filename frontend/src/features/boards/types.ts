import type { TaskStatus } from '@/lib/enums'
import type { TaskListItemDto } from '@/features/tasks/types'

export interface BoardColumnDto {
  id: string
  name: string
  order: number
  status: TaskStatus
  wipLimit?: number | null
  taskCount: number
}

export interface BoardDto {
  id: string
  projectId: string
  name: string
  isDefault: boolean
  columns: BoardColumnDto[]
}

export interface MoveTaskRequest {
  taskId: string
  targetColumnId: string
  newOrder: number
}

// برای نمایش تسک در ستون
export interface BoardTask extends TaskListItemDto {
  boardColumnId?: string | null
  order?: number
}
