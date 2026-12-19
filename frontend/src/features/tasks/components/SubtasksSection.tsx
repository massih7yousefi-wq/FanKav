import { useQuery } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { axiosClient } from '@/shared/api/axiosClient'
import { normalizeList } from '@/shared/api/normalizeList'
import { jalaliDate } from '@/lib/date'
import type { TaskSubtaskDto } from '../types'
import { TaskStatusBadge } from './TaskStatusBadge'

export function SubtasksSection({ taskId }: { taskId: string }) {
  const { data: subtasks = [], isLoading } = useQuery({
    queryKey: ['subtasks', taskId],
    queryFn: async () => {
      const { data } = await axiosClient.get(`/api/tasks/${taskId}/subtasks`)
      return normalizeList<TaskSubtaskDto>(data)
    },
    enabled: !!taskId,
  })

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-sm">زیروظایف</h3>
        <span className="text-xs text-muted-foreground">{subtasks.length}</span>
      </div>

      {isLoading ? (
        <div className="text-xs text-muted-foreground flex items-center gap-2">
          <Loader2 className="h-3 w-3 animate-spin" /> در حال بارگذاری...
        </div>
      ) : subtasks.length === 0 ? (
        <p className="text-xs text-muted-foreground">زیروظیفه‌ای ثبت نشده</p>
      ) : (
        <ul className="space-y-1">
          {subtasks.map((s) => (
            <li key={s.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/5">
              <TaskStatusBadge status={s.status} />
              <span className="text-sm flex-1 truncate">{s.title}</span>
              {s.dueDate && (
                <span className="text-xs text-muted-foreground">{jalaliDate(s.dueDate)}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
