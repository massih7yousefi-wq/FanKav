import { axiosClient } from '@/shared/api/axiosClient'
import { normalizeList } from '@/shared/api/normalizeList'
import type { MentionDto } from '../types'

export const mentionsApi = {
  async my(onlyUnread = false): Promise<MentionDto[]> {
    const { data } = await axiosClient.get('/api/mentions/my', {
      params: { onlyUnread },
    })
    return normalizeList<MentionDto>(data)
  },

  async byTask(taskId: string): Promise<MentionDto[]> {
    const { data } = await axiosClient.get(`/api/mentions/task/${taskId}`)
    return normalizeList<MentionDto>(data)
  },
}
