import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { cn } from 'cn'
import { TASK_STATUS_META } from '@/lib/enums'
import type { BoardColumnDto, BoardTask } from '../types'
import { KanbanTaskCard } from './KanbanTaskCard'

interface Props {
  column: BoardColumnDto
  tasks: BoardTask[]
  onTaskClick: (task: BoardTask) => void
}

export function KanbanColumn({ column, tasks, onTaskClick }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id })
  const meta = TASK_STATUS_META[column.status]
  const atLimit = column.wipLimit != null && tasks.length >= column.wipLimit

  return (
    <div className="flex flex-col w-72 shrink-0 max-h-full">
      <div className="flex items-center justify-between mb-2 px-1">
        <div className="flex items-center gap-2">
          <span className={cn('h-2 w-2 rounded-full', meta.color.replace('text-', 'bg-'))} />
          <h3 className="text-sm font-medium">{column.name}</h3>
          <span className="text-xs text-muted-foreground">({tasks.length})</span>
        </div>
        {column.wipLimit != null && (
          <span className={cn('text-[10px]', atLimit ? 'text-rose-300' : 'text-muted-foreground')}>
            WIP {column.wipLimit}
          </span>
        )}
      </div>

      <div
        ref={setNodeRef}
        className={cn(
          'flex-1 min-h-[120px] rounded-xl border p-2 space-y-2 overflow-y-auto transition',
          isOver ? 'border-primary/50 bg-primary/5' : 'border-white/5 bg-white/[0.02]'
        )}
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((t) => (
            <KanbanTaskCard key={t.id} task={t} onClick={() => onTaskClick(t)} />
          ))}
        </SortableContext>
        {tasks.length === 0 && (
          <div className="text-center text-xs text-muted-foreground py-6">خالی</div>
        )}
      </div>
    </div>
  )
}
