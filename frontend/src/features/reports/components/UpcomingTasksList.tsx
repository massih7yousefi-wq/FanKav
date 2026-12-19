import { Calendar } from 'lucide-react'
import { cn } from 'cn'
import { jalaliDate } from '@/lib/date'
import { TASK_PRIORITY_META, TASK_STATUS_META } from '@/lib/enums'
import type { ProjectReportUpcomingTaskDto } from '../types'

export function UpcomingTasksList({ tasks }: { tasks: ProjectReportUpcomingTaskDto[] }) {
  if (tasks.length === 0) {
    return <p className="text-sm text-muted-foreground py-6 text-center">وظیفه‌ای نزدیک نیست</p>
  }

  return (
    <ul className="space-y-2">
      {tasks.map((t) => {
        const overdue = t.dueDate && new Date(t.dueDate).getTime() < Date.now()
        return (
          <li key={t.taskId} className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/5">
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full shrink-0',
                TASK_PRIORITY_META[t.priority].color.replace('text-', 'bg-')
              )}
            />
            <span className="text-sm flex-1 truncate">{t.title}</span>
            <span
              className={cn(
                'text-[10px] px-1.5 py-0.5 rounded',
                TASK_STATUS_META[t.status].color,
                TASK_STATUS_META[t.status].bg
              )}
            >
              {TASK_STATUS_META[t.status].label}
            </span>
            {t.dueDate && (
              <span
                className={cn(
                  'text-xs flex items-center gap-1 shrink-0',
                  overdue ? 'text-rose-300' : 'text-muted-foreground'
                )}
              >
                <Calendar className="h-3 w-3" />
                {jalaliDate(t.dueDate)}
              </span>
            )}
          </li>
        )
      })}
    </ul>
  )
}
