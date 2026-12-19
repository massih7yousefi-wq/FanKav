import { useQuery } from '@tanstack/react-query'
import {
  FolderKanban,
  ListChecks,
  Users,
  AlertTriangle,
  CalendarClock,
  Loader2,
} from 'lucide-react'
import { reportsApi } from '@/features/reports/api/reportsApi'
import { OverallStatCard } from '@/features/reports/components/OverallStatCard'
import { ProjectsProgressList } from '@/features/reports/components/ProjectsProgressList'
import { useAuth } from '@/features/auth/context/AuthContext'

export default function DashboardPage() {
  const { user } = useAuth()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['reports', 'overall'],
    queryFn: reportsApi.overall,
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">داشبورد</h1>
        <p className="text-sm text-muted-foreground mt-1">
          خوش آمدی {user?.fullName ?? ''} 👋
        </p>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin ml-2" />
          در حال بارگذاری...
        </div>
      )}

      {isError && (
        <div className="glass rounded-2xl border border-rose-500/30 p-6 text-center text-rose-300">
          خطا در دریافت گزارش‌ها
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <OverallStatCard label="پروژه‌ها" value={data.totalProjects} icon={FolderKanban} accent="blue" />
            <OverallStatCard label="وظایف" value={data.totalTasks} icon={ListChecks} accent="violet" />
            <OverallStatCard label="کاربران" value={data.totalUsers} icon={Users} accent="emerald" />
            <OverallStatCard label="عقب‌افتاده" value={data.overdueTasks} icon={AlertTriangle} accent="rose" />
            <OverallStatCard label="این هفته" value={data.dueThisWeek} icon={CalendarClock} accent="amber" />
          </div>

          <div className="glass rounded-2xl border border-white/10 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-medium">پیشرفت پروژه‌ها</h2>
              <span className="text-xs text-muted-foreground">{data.projects.length} پروژه</span>
            </div>
            <ProjectsProgressList projects={data.projects} />
          </div>
        </>
      )}
    </div>
  )
}
