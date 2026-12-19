import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  ChevronLeft, ChevronRight, Loader2, Calendar as CalendarIcon,
} from 'lucide-react'
import { addDays, addWeeks, addMonths, format, subDays, subWeeks, subMonths } from 'date-fns-jalali'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { jalaliDate } from '@/lib/date'
import { calendarApi } from '../api/calendarApi'
import { MonthlyView } from '../components/MonthlyView'
import { WeeklyView } from '../components/WeeklyView'
import { DailyView } from '../components/DailyView'
import { TaskDetailDrawer } from '@/features/tasks/components/TaskDetailDrawer'
import type { CalendarView, CalendarEventDto } from '../types'

export function CalendarPage() {
  const [view, setView] = useState<CalendarView>('Monthly')
  const [anchor, setAnchor] = useState<Date>(new Date())
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)

  const anchorIso = anchor.toISOString()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['calendar', view, anchorIso],
    queryFn: () => calendarApi.get({ view, anchor: anchorIso }),
  })

  const navigate = (dir: -1 | 1) => {
    if (view === 'Daily') setAnchor((d) => (dir === 1 ? addDays(d, 1) : subDays(d, 1)))
    else if (view === 'Weekly') setAnchor((d) => (dir === 1 ? addWeeks(d, 1) : subWeeks(d, 1)))
    else setAnchor((d) => (dir === 1 ? addMonths(d, 1) : subMonths(d, 1)))
  }

  const handleEventClick = (e: CalendarEventDto) => setSelectedTaskId(e.taskId)

  const title = (() => {
    if (view === 'Daily') return jalaliDate(anchor, 'EEEE d MMMM yyyy')
    if (view === 'Weekly') {
      const start = format(addDays(anchor, -3), 'yyyy/MM/dd')
      const end = format(addDays(anchor, 3), 'yyyy/MM/dd')
      return `${start} — ${end}`
    }
    return jalaliDate(anchor, 'MMMM yyyy')
  })()

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <CalendarIcon className="h-6 w-6 text-primary" />
          <div>
            <h1 className="text-2xl font-semibold">تقویم</h1>
            <p className="text-sm text-muted-foreground">نمای وظایف بر اساس تاریخ</p>
          </div>
        </div>

        <Tabs value={view} onValueChange={(v) => v && setView(v as CalendarView)}>
          <TabsList>
            <TabsTrigger value="Daily">روزانه</TabsTrigger>
            <TabsTrigger value="Weekly">هفتگی</TabsTrigger>
            <TabsTrigger value="Monthly">ماهانه</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => navigate(-1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => navigate(1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setAnchor(new Date())}>
            امروز
          </Button>
        </div>
        <span className="text-sm font-medium">{title}</span>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin ml-2" />
          در حال بارگذاری...
        </div>
      )}

      {isError && (
        <div className="glass rounded-2xl border border-rose-500/30 p-6 text-center text-rose-300">
          خطا در دریافت تقویم
        </div>
      )}

      {data && !isLoading && (
        <>
          {view === 'Monthly' && <MonthlyView days={data.days} onEventClick={handleEventClick} />}
          {view === 'Weekly' && <WeeklyView days={data.days} onEventClick={handleEventClick} />}
          {view === 'Daily' && <DailyView days={data.days} onEventClick={handleEventClick} />}
        </>
      )}

      <TaskDetailDrawer
        taskId={selectedTaskId}
        onOpenChange={(o) => !o && setSelectedTaskId(null)}
        canEdit={true}
        canDelete={true}
      />
    </div>
  )
}
