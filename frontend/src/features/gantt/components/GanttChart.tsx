import { useMemo } from 'react'
import { cn } from 'cn'
import { TASK_STATUS_META, TASK_PRIORITY_META } from '@/lib/enums'
import { jalaliDate } from '@/lib/date'
import type { GanttResponseDto, GanttTaskDto } from '../types'

interface Props {
  data: GanttResponseDto
  onTaskClick?: (task: GanttTaskDto) => void
}

const DAY_MS = 24 * 60 * 60 * 1000

export function GanttChart({ data, onTaskClick }: Props) {
  const range = useMemo(() => {
    const start = new Date(data.viewStartDate).getTime()
    const end = new Date(data.viewEndDate).getTime()
    const totalDays = Math.max(1, Math.ceil((end - start) / DAY_MS))
    return { start, end, totalDays }
  }, [data.viewStartDate, data.viewEndDate])

  const tasksWithDates = data.tasks.filter((t) => t.startDate || t.dueDate)

  const dayToPercent = (ts: number) => {
    const p = ((ts - range.start) / (range.end - range.start)) * 100
    return Math.max(0, Math.min(100, p))
  }

  if (tasksWithDates.length === 0) {
    return (
      <div className="glass rounded-2xl border border-white/10 p-8 text-center text-sm text-muted-foreground">
        برای این پروژه وظیفه‌ای با تاریخ شروع/پایان وجود ندارد
      </div>
    )
  }

  return (
    <div className="glass rounded-2xl border border-white/10 overflow-hidden">
      <div className="grid grid-cols-[220px_1fr] border-b border-white/10 text-xs text-muted-foreground">
        <div className="px-3 py-2 border-l border-white/5">وظیفه</div>
        <div className="relative px-3 py-2">
          <div className="flex justify-between">
            <span>{jalaliDate(data.viewStartDate)}</span>
            <span>{jalaliDate(data.viewEndDate)}</span>
          </div>
          <div className="absolute inset-0 grid grid-cols-4 opacity-30 pointer-events-none">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border-l border-white/20" style={{ gridColumn: i + 1 }} />
            ))}
          </div>
        </div>
      </div>

      <div className="max-h-[60vh] overflow-y-auto">
        {tasksWithDates.map((t) => {
          const start = t.startDate ? new Date(t.startDate).getTime() : new Date(t.dueDate!).getTime()
          const end = t.dueDate ? new Date(t.dueDate).getTime() : start + DAY_MS
          const left = dayToPercent(start)
          const right = dayToPercent(end)
          const width = Math.max(1, right - left)
          const statusMeta = TASK_STATUS_META[t.status]
          const priorityMeta = TASK_PRIORITY_META[t.priority]

          return (
            <div
              key={t.id}
              className="grid grid-cols-[220px_1fr] border-b border-white/5 last:border-0 hover:bg-white/[0.02] cursor-pointer"
              onClick={() => onTaskClick?.(t)}
            >
              <div className="px-3 py-2 border-l border-white/5 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span
                    className={cn('h-1.5 w-1.5 rounded-full shrink-0', priorityMeta.color.replace('text-', 'bg-'))}
                  />
                  <span className="text-xs font-medium truncate">{t.title}</span>
                </div>
                <span className={cn('text-[10px]', statusMeta.color)}>{statusMeta.label}</span>
              </div>
              <div className="relative py-2 pr-3 pl-3">
                <div className="relative h-6 rounded bg-white/5">
                  <div
                    className={cn(
                      'absolute top-0 bottom-0 rounded flex items-center justify-end px-1',
                      statusMeta.bg.replace('/15', '/40'),
                      'border',
                      statusMeta.border
                    )}
                    style={{ left: `${left}%`, width: `${width}%` }}
                    title={`${t.title} · ${t.progressPercent}%`}
                  >
                    <div
                      className={cn('absolute top-0 bottom-0 right-0 rounded-l', statusMeta.color.replace('text-', 'bg-'), 'opacity-60')}
                      style={{ width: `${t.progressPercent}%` }}
                    />
                    {width > 10 && (
                      <span className="relative z-10 text-[9px] text-white/90 pr-1" dir="ltr">
                        {t.progressPercent}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
