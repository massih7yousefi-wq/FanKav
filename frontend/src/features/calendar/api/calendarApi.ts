import { axiosClient } from '@/shared/api/axiosClient'
import type { CalendarQuery, CalendarResponseDto } from '../types'

export const calendarApi = {
  async get(query: CalendarQuery): Promise<CalendarResponseDto> {
    const { data } = await axiosClient.get<CalendarResponseDto>('/api/calendar', {
      params: {
        view: query.view,
        anchor: query.anchor,
        projectId: query.projectId,
        assigneeId: query.assigneeId,
        statuses: query.statuses,
      },
    })
    return data
  },
}
