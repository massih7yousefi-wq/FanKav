import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CheckSquare, Loader2 } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { tasksApi } from '../api/tasksApi'
import { TaskList } from '../components/TaskList'
import { TaskDetailDrawer } from '../components/TaskDetailDrawer'
import type { TaskListItemDto } from '../types'

type Scope = 'assigned' | 'created' | 'overdue' | 'upcoming'

export function MyTasksPage() {
  const [scope, setScope] = useState<Scope>('assigned')
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)

  const { data = [], isLoading, isError } = useQuery({
    queryKey: ['my-tasks', scope],
    queryFn: async () => {
      if (scope === 'assigned') return tasksApi.assignedToMe()
      if (scope === 'created') return tasksApi.createdByMe()
      if (scope === 'overdue') return tasksApi.overdue()
      return tasksApi.upcoming()
    },
  })

  const isOverdue = (t: TaskListItemDto) => {
    if (!t.dueDate) return false
    if (t.status === 5 || t.status === 6) return false
    return new Date(t.dueDate).getTime() < Date.now()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <CheckSquare className="h-6 w-6 text-primary" />
        <div>
          <h1 className="text-2xl font-semibold">وظایف من</h1>
          <p className="text-sm text-muted-foreground">وظایف مرتبط با شما در همه پروژه‌ها</p>
        </div>
      </div>

      <Tabs value={scope} onValueChange={(v) => v && setScope(v as Scope)}>
        <TabsList>
          <TabsTrigger value="assigned">به من واگذارشده</TabsTrigger>
          <TabsTrigger value="created">ساخته‌شده توسط من</TabsTrigger>
          <TabsTrigger value="overdue">عقب‌افتاده</TabsTrigger>
          <TabsTrigger value="upcoming">پیش‌رو</TabsTrigger>
        </TabsList>
      </Tabs>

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
          tasks={data}
          isOverdue={isOverdue}
          onSelect={(t) => setSelectedTaskId(t.id)}
        />
      )}

      <TaskDetailDrawer
        taskId={selectedTaskId}
        onOpenChange={(o) => !o && setSelectedTaskId(null)}
        canEdit={true}
        canDelete={false}
      />
    </div>
  )
}

