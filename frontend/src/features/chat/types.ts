export interface ChatUser {
  userId: string
  fullName: string
  avatarUrl?: string | null
}

export interface ChatConversation {
  id: string
  title?: string | null
  isGroup: boolean
  lastMessageAt: string
  lastMessagePreview?: string | null
  participants: ChatUser[]
  unreadCount: number
}

export interface ChatMessage {
  id: string
  conversationId: string
  senderId: string
  senderName: string
  senderAvatar?: string | null
  body?: string | null
  attachmentUrl?: string | null
  attachmentType?: 'image' | 'audio' | 'file' | null
  attachmentFileName?: string | null
  attachmentSizeBytes?: number | null
  parentMessageId?: string | null
  createdAt: string
}

export interface SendMessageRequest {
  body?: string | null
  parentMessageId?: string | null
}

export interface CreateGroupRequest {
  title: string
  participantUserIds: string[]
}
