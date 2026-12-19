import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Loader2, FolderKanban, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { tasksApi } from '@/features/tasks/api/tasksApi'
import { TaskDetailDrawer } from '@/features/tasks/components/TaskDetailDrawer'
import { TaskFormModal } from '@/features/tasks/components/TaskFormModal'
import { useProjectRole } from '@/features/projects/hooks/useProjectRole'
import { boardsApi } from '../api/boardsApi'
import { KanbanBoard } from '../components/KanbanBoard'
import type { BoardTask } from '../types'

interface Props {
  projectId: string
}

export function BoardPage({ projectId }: Props) {
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const { canEdit, canManage } = useProjectRole(projectId)

  const { data: boards = [], isLoading: loadingBoards, isError: boardsError } = useQuery({
    queryKey: ['boards', projectId],
    queryFn: () => boardsApi.listByProject(projectId),
    enabled: !!projectId,
  })

  const board = boards[0]

  const { data: tasks = [], isLoading: loadingTasks } = useQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => tasksApi.list({ projectId }),
    enabled: !!projectId,
  })

  const boardTasks: BoardTask[] = useMemo(
    () =>
      tasks.map((t) => ({
        ...t,
        boardColumnId: null,
        order: 0,
      })),
    [tasks]
  )

  if (loadingBoards) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin ml-2" />
        در حال بارگذاری...
      </div>
    )
  }

  if (boardsError || !board) {
    return (
      <div className="glass rounded-2xl border border-white/10 p-8 text-center">
        <FolderKanban className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
        <p className="text-sm text-muted-foreground mb-4">
          برای این پروژه بوردی تعریف نشده
        </p>
        {canManage && (
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            ساخت بورد (به‌زودی)
          </Button>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium">{board.name}</h2>
        {canEdit && (
          <Button onClick={() => setFormOpen(true)} size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            وظیفه جدید
          </Button>
        )}
      </div>

      {loadingTasks ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin ml-2" />
          در حال بارگذاری وظایف...
        </div>
      ) : (
        <KanbanBoard
          board={board}
          tasks={boardTasks}
          onTaskClick={(t) => setSelectedTaskId(t.id)}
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
