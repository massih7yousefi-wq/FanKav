import { axiosClient } from '@/shared/api/axiosClient'
import { normalizeList } from '@/shared/api/normalizeList'
import type { AuditLogsResponseDto, AuditLogItemDto } from '../types'

export const auditLogsApi = {
  async list(params: {
    userId?: string
    entityType?: string
    page?: number
    pageSize?: number
  }): Promise<AuditLogsResponseDto> {
    const { data } = await axiosClient.get('/api/audit-logs', { params })
    const obj = data as {
      items?: AuditLogItemDto[]
      value?: AuditLogItemDto[]
      total?: number
      count?: number
      Count?: number
      page?: number
      pageSize?: number
    }
    const items = normalizeList<AuditLogItemDto>(data)
    return {
      items,
      total: obj.total ?? obj.count ?? obj.Count ?? items.length,
      page: obj.page ?? params.page ?? 1,
      pageSize: obj.pageSize ?? params.pageSize ?? items.length,
    }
  },
}
