import { axiosClient } from '@/shared/api/axiosClient'
import type {
  ActiveTimerDto,
  CreateTimeEntryRequest,
  StartTimerRequest,
  StopTimerRequest,
  TimeSummaryDto,
} from '../types'

export const timersApi = {
  async active(): Promise<ActiveTimerDto | null> {
    const { data } = await axiosClient.get<ActiveTimerDto | null>('/api/timers/active')
    return data
  },

  async start(payload: StartTimerRequest): Promise<ActiveTimerDto> {
    const { data } = await axiosClient.post<ActiveTimerDto>('/api/timers/start', payload)
    return data
  },

  async stop(payload: StopTimerRequest = {}): Promise<void> {
    await axiosClient.post('/api/timers/stop', payload)
  },

  async cancel(): Promise<void> {
    await axiosClient.delete('/api/timers/cancel')
  },

  async listTimeEntries(taskId: string): Promise<TimeSummaryDto> {
    const { data } = await axiosClient.get<TimeSummaryDto>(`/api/tasks/${taskId}/time-entries`)
    return data
  },

  async addTimeEntry(taskId: string, payload: CreateTimeEntryRequest): Promise<void> {
    await axiosClient.post(`/api/tasks/${taskId}/time-entries`, payload)
  },

  async removeTimeEntry(taskId: string, entryId: string): Promise<void> {
    await axiosClient.delete(`/api/tasks/${taskId}/time-entries/${entryId}`)
  },
}
