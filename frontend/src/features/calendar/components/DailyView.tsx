import { format } from 'date-fns-jalali'
import { faIR } from 'date-fns-jalali/locale'
import { Calendar, User, Flag } from 'lucide-react'
import { cn } from 'cn'
import { TASK_PRIORITY_META, TASK_STATUS_META } from '@/lib/enums'
import { jalaliDate } from '@/lib/date'
import type { CalendarDayDto, CalendarEventDto } from '../types'

interface Props {
  days: CalendarDayDto[]
  onEventClick: (e: CalendarEventDto) => void
}

export function DailyView({ days, onEventClick }: Props) {
  if (days.length === 0) return null
  const d = days[0]
  const date = new Date(d.date)

  return (
    <div className="space-y-3">
      <div className="glass rounded-xl border border-white/10 p-3 flex items-center gap-2">
        <Calendar className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium">{format(date, 'EEEE d MMMM yyyy', { locale: faIR })}</span>
        <span className="text-xs text-muted-foreground mr-auto">{d.events.length} وظیفه</span>
      </div>

      {d.events.length === 0 ? (
        <div className="glass rounded-2xl border border-white/10 p-12 text-center text-sm text-muted-foreground">
          برای این روز وظیفه‌ای ثبت نشده
        </div>
      ) : (
        <div className="space-y-2">
          {d.events.map((e) => {
            const status = TASK_STATUS_META[e.status]
            return (
              <button
                key={e.taskId}
                onClick={() => onEventClick(e)}
                className="glass rounded-xl border border-white/10 p-3 w-full text-right hover:border-white/20 transition flex items-start gap-3"
              >
                <span className={cn('h-2 w-2 rounded-full shrink-0 mt-2', TASK_PRIORITY_META[e.priority].color.replace('text-', 'bg-'))} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{e.title}</p>
                  <p className="text-xs text-muted-foreground">{e.projectName}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground flex-wrap">
                    <span className={cn('px-1.5 py-0.5 rounded text-[10px] border', status.color, status.bg, status.border)}>
                      {status.label}
                    </span>
                    {e.startDate && (
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        شروع: {jalaliDate(e.startDate)}
                      </span>
                    )}
                    {e.dueDate && (
                      <span className={cn('flex items-center gap-1', e.isOverdue && 'text-rose-300')}>
                        <Flag className="h-3 w-3" />
                        پایان: {jalaliDate(e.dueDate)}
                      </span>
                    )}
                    {e.assignees.length > 0 && (
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {e.assignees.map((a) => a.fullName).join('، ')}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
