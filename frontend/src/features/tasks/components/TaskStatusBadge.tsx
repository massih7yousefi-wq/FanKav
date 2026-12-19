import { Badge } from '@/components/ui/badge'
import { cn } from 'cn'
import { TASK_PRIORITY_META, TASK_STATUS_META, type TaskPriority, type TaskStatus } from '@/lib/enums'

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const meta = TASK_STATUS_META[status]
  return (
    <Badge
      variant="outline"
      className={cn('border', meta.color, meta.bg, meta.border)}
    >
      {meta.label}
    </Badge>
  )
}

export function TaskPriorityBadge({ priority }: { priority: TaskPriority }) {
  const meta = TASK_PRIORITY_META[priority]
  return (
    <Badge
      variant="outline"
      className={cn('border', meta.color, meta.bg, meta.border)}
    >
      {meta.label}
    </Badge>
  )
}
