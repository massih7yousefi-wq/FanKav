import { axiosClient } from '@/shared/api/axiosClient'
import type { GanttResponseDto } from '../types'

export const ganttApi = {
  async get(projectId: string, viewStart?: string, viewEnd?: string): Promise<GanttResponseDto> {
    const { data } = await axiosClient.get<GanttResponseDto>(`/api/projects/${projectId}/gantt`, {
      params: { viewStart, viewEnd },
    })
    return data
  },
}
