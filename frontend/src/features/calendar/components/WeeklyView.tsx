import { format } from 'date-fns-jalali'
import { faIR } from 'date-fns-jalali/locale'
import { cn } from 'cn'
import { isToday } from 'date-fns-jalali'
import type { CalendarDayDto, CalendarEventDto } from '../types'
import { EventChip } from './EventChip'

interface Props {
  days: CalendarDayDto[]
  onEventClick: (e: CalendarEventDto) => void
}

export function WeeklyView({ days, onEventClick }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-7 gap-2">
      {days.map((d) => {
        const date = new Date(d.date)
        const today = isToday(date)
        return (
          <div
            key={d.date}
            className={cn(
              'glass rounded-xl border p-2 min-h-[180px] space-y-1.5',
              today ? 'border-primary/40' : 'border-white/10'
            )}
          >
            <div className={cn('text-xs flex items-center justify-between', today ? 'text-primary font-medium' : 'text-muted-foreground')}>
              <span>{format(date, 'EEEE', { locale: faIR })}</span>
              <span>{format(date, 'MM/dd', { locale: faIR })}</span>
            </div>
            <div className="space-y-1">
              {d.events.length === 0 ? (
                <p className="text-[10px] text-muted-foreground text-center py-3">—</p>
              ) : (
                d.events.map((e) => (
                  <EventChip key={e.taskId} event={e} onClick={() => onEventClick(e)} />
                ))
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
