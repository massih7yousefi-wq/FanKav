import { useQuery } from '@tanstack/react-query'
import {
  CheckCircle2, Clock, AlertTriangle, Ban, ListChecks, Loader2,
} from 'lucide-react'
import { reportsApi } from '../api/reportsApi'
import { StatusPieChart } from '../components/StatusPieChart'
import { PriorityBarChart } from '../components/PriorityBarChart'
import { CompletionTrendChart } from '../components/CompletionTrendChart'
import { MemberPerformanceTable } from '../components/MemberPerformanceTable'
import { UpcomingTasksList } from '../components/UpcomingTasksList'
import { cn } from 'cn'

export function ProjectReportsPage({ projectId }: { projectId: string }) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['reports', 'project', projectId],
    queryFn: () => reportsApi.project(projectId),
    enabled: !!projectId,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin ml-2" />
        در حال بارگذاری گزارش...
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="glass rounded-2xl border border-rose-500/30 p-6 text-center text-rose-300">
        خطا در دریافت گزارش پروژه
      </div>
    )
  }

  const stats = [
    { label: 'کل وظایف', value: data.totalTasks, icon: ListChecks, color: 'text-violet-300' },
    { label: 'انجام‌شده', value: data.doneTasks, icon: CheckCircle2, color: 'text-emerald-300' },
    { label: 'در حال انجام', value: data.inProgressTasks, icon: Clock, color: 'text-blue-300' },
    { label: 'عقب‌افتاده', value: data.overdueTasks, icon: AlertTriangle, color: 'text-rose-300' },
    { label: 'مسدود', value: data.blockedTasks, icon: Ban, color: 'text-amber-300' },
  ]

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <div key={s.label} className="glass rounded-xl border border-white/10 p-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground">{s.label}</span>
                <Icon className={cn('h-4 w-4', s.color)} />
              </div>
              <p className="text-2xl font-semibold">{s.value}</p>
            </div>
          )
        })}
      </div>

      <div className="glass rounded-2xl border border-white/10 p-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">درصد تکمیل کل پروژه</span>
          <span className="text-sm text-muted-foreground">{data.completionPercent}%</span>
        </div>
        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-l from-emerald-400 to-emerald-600 transition-all"
            style={{ width: `${data.completionPercent}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass rounded-2xl border border-white/10 p-5">
          <h3 className="text-sm font-medium mb-3">وضعیت وظایف</h3>
          <StatusPieChart data={data.byStatus} />
        </div>
        <div className="glass rounded-2xl border border-white/10 p-5">
          <h3 className="text-sm font-medium mb-3">اولویت وظایف</h3>
          <PriorityBarChart data={data.byPriority} />
        </div>
      </div>

      <div className="glass rounded-2xl border border-white/10 p-5">
        <h3 className="text-sm font-medium mb-3">روند ۳۰ روزه</h3>
        <CompletionTrendChart data={data.completionTrend} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass rounded-2xl border border-white/10 p-5">
          <h3 className="text-sm font-medium mb-3">عملکرد اعضا</h3>
          <MemberPerformanceTable members={data.memberPerformance} />
        </div>
        <div className="glass rounded-2xl border border-white/10 p-5">
          <h3 className="text-sm font-medium mb-3">وظایف نزدیک</h3>
          <UpcomingTasksList tasks={data.upcomingTasks} />
        </div>
      </div>
    </div>
  )
}
