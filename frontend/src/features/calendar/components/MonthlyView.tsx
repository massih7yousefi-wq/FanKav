import { format, startOfWeek, endOfWeek, addDays, isSameMonth, isToday } from 'date-fns-jalali'
import { faIR } from 'date-fns-jalali/locale'
import { cn } from 'cn'
import type { CalendarDayDto, CalendarEventDto } from '../types'
import { EventChip } from './EventChip'

interface Props {
  days: CalendarDayDto[]
  onEventClick: (e: CalendarEventDto) => void
}

const WEEK_DAYS = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه']

export function MonthlyView({ days, onEventClick }: Props) {
  if (days.length === 0) return null

  // ساخت ماتریس ۶ هفته‌ای بر اساس اولین روز
  const firstDate = new Date(days[0].date)
  // در تقویم شمسی، هفته از شنبه شروع می‌شود (weekStartsOn: 6 یعنی شنبه)
  const gridStart = startOfWeek(firstDate, { weekStartsOn: 6 })
  const gridEnd = endOfWeek(new Date(days[days.length - 1].date), { weekStartsOn: 6 })

  const allDays: Date[] = []
  let cursor = gridStart
  while (cursor <= gridEnd) {
    allDays.push(cursor)
    cursor = addDays(cursor, 1)
  }

  const eventMap = new Map<string, CalendarEventDto[]>()
  days.forEach((d) => {
    const key = format(new Date(d.date), 'yyyy-MM-dd')
    eventMap.set(key, d.events)
  })

  // تقسیم به هفته‌ها
  const weeks: Date[][] = []
  for (let i = 0; i < allDays.length; i += 7) {
    weeks.push(allDays.slice(i, i + 7))
  }

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-7 gap-1 text-xs text-muted-foreground">
        {WEEK_DAYS.map((w) => (
          <div key={w} className="text-center py-2">{w}</div>
        ))}
      </div>
      <div className="space-y-1">
        {weeks.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7 gap-1">
            {week.map((date) => {
              const key = format(date, 'yyyy-MM-dd')
              const events = eventMap.get(key) ?? []
              const inMonth = isSameMonth(date, firstDate)
              const today = isToday(date)
              return (
                <div
                  key={key}
                  className={cn(
                    'min-h-[100px] rounded-lg border p-1.5 transition',
                    inMonth ? 'border-white/5 bg-white/[0.02]' : 'border-white/[0.02] bg-transparent opacity-40',
                    today && 'border-primary/40 bg-primary/5'
                  )}
                >
                  <div
                    className={cn(
                      'text-xs mb-1 px-1 flex items-center justify-between',
                      today ? 'text-primary font-medium' : 'text-muted-foreground'
                    )}
                  >
                    <span>{format(date, 'd', { locale: faIR })}</span>
                    {events.length > 0 && (
                      <span className="text-[9px] text-muted-foreground">{events.length}</span>
                    )}
                  </div>
                  <div className="space-y-0.5 overflow-hidden">
                    {events.slice(0, 3).map((e) => (
                      <EventChip key={e.taskId} event={e} onClick={() => onEventClick(e)} compact />
                    ))}
                    {events.length > 3 && (
                      <p className="text-[9px] text-muted-foreground px-1">+{events.length - 3} مورد</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

