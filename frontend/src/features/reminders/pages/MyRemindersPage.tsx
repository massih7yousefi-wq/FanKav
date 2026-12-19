import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Bell, Loader2, Check } from 'lucide-react'
import { cn } from 'cn'
import { jalaliDateTime, jalaliRelative } from '@/lib/date'
import { Button } from '@/components/ui/button'
import { remindersApi } from '../api/remindersApi'
import { TaskDetailDrawer } from '@/features/tasks/components/TaskDetailDrawer'

export function MyRemindersPage() {
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)

  const { data = [], isLoading, isError } = useQuery({
    queryKey: ['my-reminders', showAll],
    queryFn: () => remindersApi.my(!showAll),
  })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Bell className="h-6 w-6 text-primary" />
          <div>
            <h1 className="text-2xl font-semibold">یادآورها</h1>
            <p className="text-sm text-muted-foreground">یادآورهای وظایف شما</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => setShowAll((s) => !s)}>
          {showAll ? 'فقط در انتظار' : 'نمایش همه'}
        </Button>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin ml-2" />
          در حال بارگذاری...
        </div>
      )}

      {isError && (
        <div className="glass rounded-2xl border border-rose-500/30 p-6 text-center text-rose-300">
          خطا در دریافت یادآورها
        </div>
      )}

      {!isLoading && !isError && data.length === 0 && (
        <div className="glass rounded-2xl border border-white/10 p-12 text-center">
          <Bell className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">یادآوری‌ای موجود نیست</p>
        </div>
      )}

      {!isLoading && !isError && data.length > 0 && (
        <ul className="glass rounded-2xl border border-white/10 divide-y divide-white/5 overflow-hidden">
          {data.map((r) => {
            const past = new Date(r.remindAt).getTime() < Date.now()
            return (
              <li key={r.id}>
                <button
                  onClick={() => setSelectedTaskId(r.taskId)}
                  className="w-full text-right p-4 hover:bg-white/5 transition flex items-start gap-2"
                >
                  {r.isSent ? (
                    <Check className="h-4 w-4 mt-0.5 text-emerald-300 shrink-0" />
                  ) : (
                    <Bell className={cn('h-4 w-4 mt-0.5 shrink-0', past ? 'text-amber-300' : 'text-primary')} />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{r.taskTitle}</p>
                    {r.message && <p className="text-xs text-muted-foreground mt-0.5">{r.message}</p>}
                    <p className="text-xs text-muted-foreground mt-1">
                      {jalaliDateTime(r.remindAt)} · {jalaliRelative(r.remindAt)}
                    </p>
                  </div>
                  {r.isSent && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 shrink-0">
                      ارسال‌شده
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <TaskDetailDrawer
        taskId={selectedTaskId}
        onOpenChange={(o) => !o && setSelectedTaskId(null)}
        canEdit={true}
        canDelete={false}
      />
    </div>
  )
}
