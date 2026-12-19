import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Loader2, BarChart3 } from 'lucide-react'
import { ganttApi } from '../api/ganttApi'
import { GanttChart } from '../components/GanttChart'
import { TaskDetailDrawer } from '@/features/tasks/components/TaskDetailDrawer'
import type { GanttTaskDto } from '../types'

export function GanttPage({ projectId }: { projectId: string }) {
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['gantt', projectId],
    queryFn: () => ganttApi.get(projectId),
    enabled: !!projectId,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin ml-2" />
        در حال بارگذاری...
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="glass rounded-2xl border border-rose-500/30 p-6 text-center text-rose-300">
        خطا در دریافت داده‌های گانت
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <BarChart3 className="h-5 w-5 text-primary" />
        <div>
          <h2 className="text-lg font-medium">نمودار گانت</h2>
          <p className="text-xs text-muted-foreground">
            {data.projectName} · {data.tasks.length} وظیفه
          </p>
        </div>
      </div>

      <GanttChart data={data} onTaskClick={(t: GanttTaskDto) => setSelectedTaskId(t.id)} />

      <TaskDetailDrawer
        taskId={selectedTaskId}
        onOpenChange={(o) => !o && setSelectedTaskId(null)}
        canEdit={true}
        canDelete={false}
      />
    </div>
  )
}
