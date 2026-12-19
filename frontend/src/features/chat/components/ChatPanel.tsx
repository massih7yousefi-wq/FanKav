import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, Loader2, MessageSquare, Users, Plus, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { useAuth } from '@/features/auth/context/AuthContext'
import { mediaUrl } from '@/shared/api/mediaUrl'
import { usersApi } from '@/features/users/api/usersApi'
import { jalaliRelative } from '@/lib/date'
import { cn } from 'cn'
import { chatApi } from '../api/chatApi'
import type { ChatConversation } from '../types'
import { ChatWindow } from './ChatWindow'

function ConversationItem({
  conv,
  isActive,
  onClick,
}: {
  conv: ChatConversation
  isActive: boolean
  onClick: () => void
}) {
  const { user } = useAuth()
  const other = conv.participants.find((p) => p.userId !== user?.id)
  const avatar = mediaUrl(conv.isGroup ? null : other?.avatarUrl)
  const title = conv.isGroup ? conv.title ?? 'گروه' : other?.fullName ?? 'گفتگو'

  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full text-right p-2.5 rounded-xl flex items-center gap-2 transition',
        isActive ? 'bg-primary/15 border border-primary/30' : 'hover:bg-white/5 border border-transparent',
      )}
    >
      <div className="h-9 w-9 rounded-full bg-white/10 flex items-center justify-center overflow-hidden shrink-0">
        {conv.isGroup ? (
          <Users className="h-4 w-4 text-muted-foreground" />
        ) : avatar ? (
          <img src={avatar} alt={title} className="h-full w-full object-cover" />
        ) : (
          <span className="text-xs">{title[0] ?? '?'}</span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1">
          <p className="text-sm font-medium truncate">{title}</p>
          <span className="text-[10px] text-muted-foreground shrink-0">
            {jalaliRelative(conv.lastMessageAt)}
          </span>
        </div>
        <p className="text-xs text-muted-foreground truncate">
          {conv.lastMessagePreview ?? '—'}
        </p>
      </div>
      {conv.unreadCount > 0 && (
        <span className="h-5 min-w-5 px-1.5 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center shrink-0">
          {conv.unreadCount}
        </span>
      )}
    </button>
  )
}

function NewChatModal({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  onCreated: (id: string) => void
}) {
  const qc = useQueryClient()
  const { user } = useAuth()
  const [mode, setMode] = useState<'private' | 'group'>('private')
  const [search, setSearch] = useState('')
  const [title, setTitle] = useState('')
  const [selected, setSelected] = useState<string[]>([])

  const { data: users = [] } = useQuery({
    queryKey: ['users', 'all-for-chat'],
    queryFn: () => usersApi.list(undefined, 1, 200),
    enabled: open,
  })

  const others = users.filter((u) => u.id !== user?.id)
  const filtered = others.filter(
    (u) =>
      u.fullName.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()),
  )

  const createPrivate = useMutation({
    mutationFn: (otherId: string) => chatApi.createPrivate(otherId),
    onSuccess: (conv) => {
      qc.invalidateQueries({ queryKey: ['chat-conversations'] })
      onCreated(conv.id)
      onOpenChange(false)
      setSearch('')
    },
    onError: () => toast.error('خطا در ایجاد گفتگو'),
  })

  const createGroup = useMutation({
    mutationFn: () => chatApi.createGroup(title.trim(), selected),
    onSuccess: (conv) => {
      qc.invalidateQueries({ queryKey: ['chat-conversations'] })
      onCreated(conv.id)
      onOpenChange(false)
      setTitle('')
      setSelected([])
    },
    onError: () => toast.error('خطا در ایجاد گروه'),
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-white/10 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>گفتگوی جدید</DialogTitle>
        </DialogHeader>

        <div className="flex gap-2 mb-3">
          <Button
            type="button"
            variant={mode === 'private' ? 'default' : 'outline'}
            size="sm"
            className="flex-1"
            onClick={() => setMode('private')}
          >
            خصوصی
          </Button>
          <Button
            type="button"
            variant={mode === 'group' ? 'default' : 'outline'}
            size="sm"
            className="flex-1"
            onClick={() => setMode('group')}
          >
            گروه
          </Button>
        </div>

        {mode === 'group' && (
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="نام گروه..."
            className="mb-2"
          />
        )}

        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی کاربر..."
            className="pr-9"
          />
        </div>

        <div className="max-h-60 overflow-y-auto divide-y divide-white/5 rounded-xl border border-white/10">
          {filtered.map((u) => {
            const isSelected = selected.includes(u.id)
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => {
                  if (mode === 'private') {
                    createPrivate.mutate(u.id)
                  } else {
                    setSelected((prev) =>
                      isSelected ? prev.filter((x) => x !== u.id) : [...prev, u.id],
                    )
                  }
                }}
                className={cn(
                  'w-full text-right flex items-center gap-2 px-3 py-2 hover:bg-white/5',
                  mode === 'group' && isSelected && 'bg-primary/15',
                )}
              >
                <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center overflow-hidden shrink-0">
                  {u.avatarUrl ? (
                    <img src={u.avatarUrl} alt={u.fullName} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-xs">{u.fullName[0] ?? '?'}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{u.fullName}</p>
                  <p dir="ltr" className="text-[10px] text-muted-foreground truncate">
                    {u.email}
                  </p>
                </div>
                {mode === 'group' && isSelected && (
                  <span className="text-xs text-primary">✓</span>
                )}
              </button>
            )
          })}
          {filtered.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-4">کاربری یافت نشد</p>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            انصراف
          </Button>
          {mode === 'group' && (
            <Button
              onClick={() => createGroup.mutate()}
              disabled={!title.trim() || selected.length === 0 || createGroup.isPending}
            >
              {createGroup.isPending ? 'در حال ساخت...' : `ساخت گروه (${selected.length} عضو)`}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function ChatPanel({ onClose }: { onClose?: () => void }) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [newOpen, setNewOpen] = useState(false)

  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ['chat-conversations'],
    queryFn: chatApi.conversations,
    refetchInterval: 5000,
  })

  const filtered = conversations.filter((c) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    return (
      c.title?.toLowerCase().includes(q) ||
      c.participants.some((p) => p.fullName.toLowerCase().includes(q))
    )
  })

  const active = conversations.find((c) => c.id === selectedId)

  if (active) {
    return (
      <div className="h-full">
        <ChatWindow conversation={active} onBack={() => setSelectedId(null)} />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-3 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-medium">پیام‌ها</h3>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setNewOpen(true)}
            title="گفتگوی جدید"
          >
            <Plus className="h-4 w-4" />
          </Button>
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={onClose}
              title="بستن"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="p-2 border-b border-white/10 shrink-0">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو..."
            className="h-8 pr-8 text-xs"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {isLoading ? (
          <div className="flex items-center justify-center py-8 text-xs text-muted-foreground">
            <Loader2 className="h-3 w-3 animate-spin ml-1" /> در حال بارگذاری...
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center text-xs text-muted-foreground py-8">
            گفتگویی وجود ندارد
          </div>
        ) : (
          filtered.map((c) => (
            <ConversationItem
              key={c.id}
              conv={c}
              isActive={c.id === selectedId}
              onClick={() => setSelectedId(c.id)}
            />
          ))
        )}
      </div>

      <NewChatModal
        open={newOpen}
        onOpenChange={setNewOpen}
        onCreated={(id) => setSelectedId(id)}
      />
    </div>
  )
}



