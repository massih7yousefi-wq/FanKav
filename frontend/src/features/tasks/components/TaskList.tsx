import { Calendar, ListChecks, User } from 'lucide-react'
import { cn } from 'cn'
import { jalaliDate } from '@/lib/date'
import type { TaskListItemDto } from '../types'
import { TaskPriorityBadge, TaskStatusBadge } from './TaskStatusBadge'

interface Props {
  tasks: TaskListItemDto[]
  onSelect: (task: TaskListItemDto) => void
  isOverdue?: (task: TaskListItemDto) => boolean
}

export function TaskList({ tasks, onSelect, isOverdue }: Props) {
  if (tasks.length === 0) {
    return (
      <div className="glass rounded-2xl border border-white/10 p-12 text-center text-muted-foreground">
        وظیفه‌ای یافت نشد
      </div>
    )
  }

  return (
    <div className="glass rounded-2xl border border-white/10 divide-y divide-white/5 overflow-hidden">
      {tasks.map((t) => {
        const overdue = isOverdue?.(t) ?? false
        return (
          <button
            key={t.id}
            onClick={() => onSelect(t)}
            className="w-full text-right p-4 hover:bg-white/5 transition flex items-center gap-3"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="font-medium truncate">{t.title}</span>
                {t.labels.map((l, i) => (
                  <span
                    key={i}
                    className="text-[10px] px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: `${l.color ?? '#64748b'}22`,
                      color: l.color ?? '#94a3b8',
                      border: `1px solid ${l.color ?? '#64748b'}55`,
                    }}
                  >
                    {l.name}
                  </span>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">{t.projectName}</p>
            </div>

            <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
              <TaskPriorityBadge priority={t.priority} />
              <TaskStatusBadge status={t.status} />
            </div>

            {t.checklistTotal > 0 && (
              <div className="hidden md:flex items-center gap-1 text-xs text-muted-foreground">
                <ListChecks className="h-3 w-3" />
                {t.checklistDone}/{t.checklistTotal}
              </div>
            )}

            {t.assignees.length > 0 && (
              <div className="hidden md:flex items-center gap-1 text-xs text-muted-foreground">
                <User className="h-3 w-3" />
                {t.assignees[0].fullName}
                {t.assignees.length > 1 && ` +${t.assignees.length - 1}`}
              </div>
            )}

            {t.dueDate && (
              <div
                className={cn(
                  'hidden sm:flex items-center gap-1 text-xs',
                  overdue ? 'text-rose-300' : 'text-muted-foreground'
                )}
              >
                <Calendar className="h-3 w-3" />
                {jalaliDate(t.dueDate)}
              </div>
            )}
          </button>
        )
      })}
    </div>
  )
}
