import { axiosClient } from '@/shared/api/axiosClient'
import { normalizeList } from '@/shared/api/normalizeList'
import type { ReminderDto } from '../types'

export const remindersApi = {
  async my(onlyPending = true): Promise<ReminderDto[]> {
    const { data } = await axiosClient.get('/api/my-reminders', { params: { onlyPending } })
    return normalizeList<ReminderDto>(data)
  },
}
