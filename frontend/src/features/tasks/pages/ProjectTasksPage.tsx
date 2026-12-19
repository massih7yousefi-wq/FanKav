import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Plus, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { tasksApi } from '../api/tasksApi'
import { TaskFilters, emptyFilter, type TaskFilterState } from '../components/TaskFilters'
import { TaskList } from '../components/TaskList'
import { TaskFormModal } from '../components/TaskFormModal'
import { TaskDetailDrawer } from '../components/TaskDetailDrawer'
import { useProjectRole } from '@/features/projects/hooks/useProjectRole'
import type { TaskListItemDto } from '../types'

export function ProjectTasksPage({ projectId: projectIdProp }: { projectId?: string }) {
  const { id } = useParams<{ id: string }>()
  const projectId = projectIdProp ?? id

  const [filter, setFilter] = useState<TaskFilterState>(emptyFilter)
  const [formOpen, setFormOpen] = useState(false)
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)

  const { canEdit, canManage } = useProjectRole(projectId)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['tasks', projectId, filter.status, filter.priority, filter.search, filter.overdueOnly],
    queryFn: () =>
      tasksApi.list({
        projectId,
        status: filter.status === 'all' ? undefined : filter.status,
        priority: filter.priority === 'all' ? undefined : filter.priority,
        search: filter.search || undefined,
        overdueOnly: filter.overdueOnly || undefined,
      }),
    enabled: !!projectId,
  })

  const isOverdue = (t: TaskListItemDto) => {
    if (!t.dueDate) return false
    if (t.status === 5 || t.status === 6) return false
    return new Date(t.dueDate).getTime() < Date.now()
  }

  const tasks = useMemo(() => data ?? [], [data])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <TaskFilters value={filter} onChange={setFilter} />
        {canEdit && (
          <Button onClick={() => setFormOpen(true)} className="gap-2 shrink-0">
            <Plus className="h-4 w-4" />
            وظیفه جدید
          </Button>
        )}
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin ml-2" />
          در حال بارگذاری...
        </div>
      )}

      {isError && (
        <div className="glass rounded-2xl border border-rose-500/30 p-6 text-center text-rose-300">
          خطا در دریافت وظایف
        </div>
      )}

      {!isLoading && !isError && (
        <TaskList
          tasks={tasks}
          isOverdue={isOverdue}
          onSelect={(t) => setSelectedTaskId(t.id)}
        />
      )}

      <TaskFormModal open={formOpen} onOpenChange={setFormOpen} projectId={projectId} />

      <TaskDetailDrawer
        taskId={selectedTaskId}
        onOpenChange={(o) => !o && setSelectedTaskId(null)}
        canEdit={canEdit}
        canDelete={canManage}
      />
    </div>
  )
}
