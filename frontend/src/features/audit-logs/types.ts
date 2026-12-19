export interface AuditLogItemDto {
  id: string
  userId: string
  userFullName: string
  action: string
  entityType: string
  entityId?: string | null
  details?: string | null
  ipAddress?: string | null
  createdAt: string
}

export interface AuditLogsResponseDto {
  items: AuditLogItemDto[]
  total: number
  page: number
  pageSize: number
}
