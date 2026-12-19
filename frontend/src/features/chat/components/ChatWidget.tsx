import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { MessageCircle, X } from 'lucide-react'
import { chatApi } from '../api/chatApi'
import { ChatPanel } from './ChatPanel'

export function ChatWidget() {
  const [open, setOpen] = useState(false)

  const { data: conversations = [] } = useQuery({
    queryKey: ['chat-conversations'],
    queryFn: chatApi.conversations,
    refetchInterval: 5000,
  })

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0)

  return (
    <>
      {open && (
        <div className="fixed bottom-20 left-4 z-50 w-80 sm:w-96 h-[500px] max-h-[80vh] glass border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom-4 fade-in duration-200">
          <ChatPanel onClose={() => setOpen(false)} />
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-4 left-4 z-50 h-14 w-14 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 shadow-lg shadow-blue-500/40 flex items-center justify-center text-white hover:scale-105 active:scale-95 transition-transform"
        title="پیام‌ها"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        {totalUnread > 0 && !open && (
          <span className="absolute -top-1 -right-1 h-5 min-w-5 px-1 rounded-full bg-rose-500 text-white text-[10px] flex items-center justify-center font-bold">
            {totalUnread > 99 ? '99+' : totalUnread}
          </span>
        )}
      </button>
    </>
  )
}


