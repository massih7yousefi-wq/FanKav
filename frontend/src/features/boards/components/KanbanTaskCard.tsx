import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Calendar, ListChecks, User } from 'lucide-react'
import { cn } from 'cn'
import { jalaliDate } from '@/lib/date'
import { TASK_PRIORITY_META } from '@/lib/enums'
import type { BoardTask } from '../types'

interface Props {
  task: BoardTask
  onClick: () => void
}

export function KanbanTaskCard({ task, onClick }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  const overdue =
    task.dueDate &&
    task.status !== 5 &&
    task.status !== 6 &&
    new Date(task.dueDate).getTime() < Date.now()

  const priorityMeta = TASK_PRIORITY_META[task.priority]

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={cn(
        'glass rounded-xl border border-white/10 p-3 cursor-grab active:cursor-grabbing hover:border-white/20 transition text-sm space-y-2',
        isDragging && 'ring-2 ring-primary/50'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="font-medium leading-snug line-clamp-2 flex-1">{task.title}</p>
        <span
          className={cn('text-[10px] px-1.5 py-0.5 rounded shrink-0', priorityMeta.color, priorityMeta.bg)}
        >
          {priorityMeta.label}
        </span>
      </div>

      {task.labels.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {task.labels.map((l, i) => (
            <span
              key={i}
              className="text-[10px] px-1.5 py-0.5 rounded-full"
              style={{
                backgroundColor: `${l.color ?? '#64748b'}22`,
                color: l.color ?? '#94a3b8',
                border: `1px solid ${l.color ?? '#64748b'}55`,
              }}
            >
              {l.name}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 text-[10px] text-muted-foreground flex-wrap">
        {task.checklistTotal > 0 && (
          <span className="flex items-center gap-0.5">
            <ListChecks className="h-3 w-3" />
            {task.checklistDone}/{task.checklistTotal}
          </span>
        )}
        {task.assignees.length > 0 && (
          <span className="flex items-center gap-0.5">
            <User className="h-3 w-3" />
            {task.assignees[0].fullName}
            {task.assignees.length > 1 && ` +${task.assignees.length - 1}`}
          </span>
        )}
        {task.dueDate && (
          <span className={cn('flex items-center gap-0.5', overdue && 'text-rose-300')}>
            <Calendar className="h-3 w-3" />
            {jalaliDate(task.dueDate)}
          </span>
        )}
      </div>
    </div>
  )
}
