import { useEffect, useRef, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, Loader2, Send, Paperclip, Image as ImageIcon, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/features/auth/context/AuthContext'
import { jalaliRelative } from '@/lib/date'
import { mediaUrl } from '@/shared/api/mediaUrl'
import { cn } from 'cn'
import { chatApi } from '../api/chatApi'
import { VoiceRecorder } from './VoiceRecorder'
import type { ChatConversation, ChatMessage } from '../types'

interface Props {
  conversation: ChatConversation
  onBack: () => void
}

function MessageBubble({
  msg,
  isMine,
  onDelete,
}: {
  msg: ChatMessage
  isMine: boolean
  onDelete: () => void
}) {
  const avatar = mediaUrl(msg.senderAvatar)
  const attachment = mediaUrl(msg.attachmentUrl)

  return (
    <div className={cn('flex items-end gap-1.5 group', isMine ? 'flex-row-reverse' : 'flex-row')}>
      {!isMine && (
        <div className="h-7 w-7 rounded-full bg-white/10 flex items-center justify-center overflow-hidden shrink-0">
          {avatar ? (
            <img src={avatar} alt={msg.senderName} className="h-full w-full object-cover" />
          ) : (
            <span className="text-[10px]">{msg.senderName?.[0] ?? '?'}</span>
          )}
        </div>
      )}
      <div className={cn('max-w-[75%] space-y-1', isMine ? 'items-end' : 'items-start')}>
        {!isMine && (
          <p className="text-[10px] text-muted-foreground px-1">{msg.senderName}</p>
        )}
        <div
          className={cn(
            'rounded-2xl px-3 py-2 text-sm break-words',
            isMine
              ? 'bg-primary/20 border border-primary/30 text-foreground'
              : 'bg-white/5 border border-white/10 text-foreground',
          )}
        >
          {msg.body && <p className="whitespace-pre-wrap">{msg.body}</p>}
          {msg.attachmentType === 'image' && attachment && (
            <img src={attachment} alt="image" className="rounded-lg mt-1 max-h-60 object-cover" />
          )}
          {msg.attachmentType === 'audio' && attachment && (
            <audio controls src={attachment} className="mt-1 max-w-[220px]" />
          )}
          {msg.attachmentType === 'file' && attachment && (
            <a
              href={attachment}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-xs text-primary underline mt-1"
            >
              <Paperclip className="h-3 w-3" />
              {msg.attachmentFileName ?? 'فایل'}
            </a>
          )}
        </div>
        <p className={cn('text-[10px] text-muted-foreground px-1', isMine ? 'text-left' : 'text-right')}>
          {jalaliRelative(msg.createdAt)}
        </p>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 opacity-0 group-hover:opacity-100 text-rose-400 shrink-0"
        onClick={onDelete}
        title="حذف"
      >
        <Trash2 className="h-3 w-3" />
      </Button>
    </div>
  )
}

export function ChatWindow({ conversation, onBack }: Props) {
  const qc = useQueryClient()
  const { user } = useAuth()
  const [body, setBody] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const imageInputRef = useRef<HTMLInputElement>(null)

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['chat-messages', conversation.id],
    queryFn: () => chatApi.messages(conversation.id),
    refetchInterval: 3000,
  })

  const sendMutation = useMutation({
    mutationFn: (text: string) => chatApi.sendMessage(conversation.id, { body: text }),
    onSuccess: () => {
      setBody('')
      qc.invalidateQueries({ queryKey: ['chat-messages', conversation.id] })
      qc.invalidateQueries({ queryKey: ['chat-conversations'] })
    },
    onError: () => toast.error('خطا در ارسال پیام'),
  })

  const mediaMutation = useMutation({
    mutationFn: ({ file, type }: { file: File; type: 'image' | 'audio' | 'file' }) =>
      chatApi.sendMedia(conversation.id, file, type),
    onSuccess: () => {
      toast.success('فایل ارسال شد')
      qc.invalidateQueries({ queryKey: ['chat-messages', conversation.id] })
      qc.invalidateQueries({ queryKey: ['chat-conversations'] })
    },
    onError: () => toast.error('خطا در ارسال فایل'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => chatApi.deleteMessage(conversation.id, id),
    onSuccess: () => {
      toast.success('پیام حذف شد')
      qc.invalidateQueries({ queryKey: ['chat-messages', conversation.id] })
    },
    onError: () => toast.error('خطا در حذف پیام'),
  })

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  useEffect(() => {
    chatApi.markRead(conversation.id).catch(() => {})
  }, [conversation.id])

  const title = conversation.isGroup
    ? conversation.title ?? 'گروه'
    : conversation.participants.find((p) => p.userId !== user?.id)?.fullName ?? 'گفتگو'

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (body.trim()) sendMutation.mutate(body.trim())
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-white/10 shrink-0">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onBack}>
          <ArrowRight className="h-4 w-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{title}</p>
          {conversation.isGroup && (
            <p className="text-[10px] text-muted-foreground">
              {conversation.participants.length} عضو
            </p>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {isLoading ? (
          <div className="flex items-center justify-center py-8 text-muted-foreground text-xs">
            <Loader2 className="h-4 w-4 animate-spin ml-1" /> در حال بارگذاری...
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center text-xs text-muted-foreground py-8">
            هنوز پیامی ارسال نشده. اولین پیام را بفرستید.
          </div>
        ) : (
          messages.map((m) => (
            <MessageBubble
              key={m.id}
              msg={m}
              isMine={m.senderId === user?.id}
              onDelete={() => deleteMutation.mutate(m.id)}
            />
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={submit} className="border-t border-white/10 p-2 shrink-0">
        <div className="flex items-center gap-1">
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) mediaMutation.mutate({ file: f, type: 'image' })
              if (imageInputRef.current) imageInputRef.current.value = ''
            }}
          />
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) mediaMutation.mutate({ file: f, type: 'file' })
              if (fileInputRef.current) fileInputRef.current.value = ''
            }}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0 text-muted-foreground hover:text-primary"
            onClick={() => imageInputRef.current?.click()}
            disabled={mediaMutation.isPending}
            title="تصویر"
          >
            <ImageIcon className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0 text-muted-foreground hover:text-primary"
            onClick={() => fileInputRef.current?.click()}
            disabled={mediaMutation.isPending}
            title="فایل"
          >
            <Paperclip className="h-4 w-4" />
          </Button>
          <VoiceRecorder
            disabled={mediaMutation.isPending}
            onRecorded={(f) => mediaMutation.mutate({ file: f, type: 'audio' })}
          />
          <Input
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="پیام..."
            className="h-9"
          />
          <Button type="submit" size="icon" className="h-9 w-9 shrink-0" disabled={!body.trim() || sendMutation.isPending}>
            {sendMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
