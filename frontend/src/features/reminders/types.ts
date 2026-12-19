export interface ReminderDto {
  id: string
  taskId: string
  taskTitle: string
  userId: string
  userFullName: string
  remindAt: string
  message?: string | null
  isSent: boolean
  sentAt?: string | null
  createdAt: string
}
