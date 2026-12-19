import { axiosClient } from '@/shared/api/axiosClient'
import { normalizeList } from '@/shared/api/normalizeList'
import type { ChatConversation, ChatMessage, SendMessageRequest } from '../types'

export const chatApi = {
  async conversations(): Promise<ChatConversation[]> {
    const { data } = await axiosClient.get('/api/chat/conversations')
    return normalizeList<ChatConversation>(data)
  },

  async conversation(id: string): Promise<ChatConversation> {
    const { data } = await axiosClient.get<ChatConversation>(`/api/chat/conversations/${id}`)
    return data
  },

  async createPrivate(otherUserId: string): Promise<ChatConversation> {
    const { data } = await axiosClient.post<ChatConversation>(`/api/chat/private/${otherUserId}`)
    return data
  },

  async createGroup(title: string, participantUserIds: string[]): Promise<ChatConversation> {
    const { data } = await axiosClient.post<ChatConversation>('/api/chat/groups', {
      title,
      participantUserIds,
    })
    return data
  },

  async messages(conversationId: string): Promise<ChatMessage[]> {
    const { data } = await axiosClient.get(`/api/chat/conversations/${conversationId}/messages`, {
      params: { take: 100 },
    })
    return normalizeList<ChatMessage>(data)
  },

  async sendMessage(conversationId: string, payload: SendMessageRequest): Promise<ChatMessage> {
    const { data } = await axiosClient.post<ChatMessage>(
      `/api/chat/conversations/${conversationId}/messages`,
      payload,
    )
    return data
  },

  async sendMedia(
    conversationId: string,
    file: File,
    type: 'image' | 'audio' | 'file',
    body?: string,
  ): Promise<ChatMessage> {
    const form = new FormData()
    form.append('file', file)
    form.append('type', type)
    if (body) form.append('body', body)
    const { data } = await axiosClient.post<ChatMessage>(
      `/api/chat/conversations/${conversationId}/media`,
      form,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    )
    return data
  },

  async deleteMessage(conversationId: string, messageId: string): Promise<void> {
    await axiosClient.delete(`/api/chat/conversations/${conversationId}/messages/${messageId}`)
  },

  async markRead(conversationId: string): Promise<void> {
    await axiosClient.post(`/api/chat/conversations/${conversationId}/read`)
  },
}
