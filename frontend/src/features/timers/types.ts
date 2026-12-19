export interface ActiveTimerDto {
  id: string
  taskId: string
  taskTitle: string
  userId: string
  startedAt: string
  elapsedSeconds: number
  description?: string | null
}

export interface StartTimerRequest {
  taskId: string
  description?: string | null
}

export interface StopTimerRequest {
  description?: string | null
}

export interface TimeEntryDto {
  id: string
  taskId: string
  userId: string
  userFullName: string
  minutes: number
  description?: string | null
  loggedAt: string
}

export interface TimeSummaryDto {
  totalEstimatedMinutes: number
  totalActualMinutes: number
  remainingMinutes: number
  percentComplete: number
  entries: TimeEntryDto[]
}

export interface CreateTimeEntryRequest {
  minutes: number
  description?: string | null
}
