import { cn } from 'cn'
import { TASK_PRIORITY_META, TASK_STATUS_META } from '@/lib/enums'
import type { CalendarEventDto } from '../types'

interface Props {
  event: CalendarEventDto
  onClick?: () => void
  compact?: boolean
}

export function EventChip({ event, onClick, compact }: Props) {
  const statusMeta = TASK_STATUS_META[event.status]

  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full text-right rounded px-1.5 py-0.5 text-[10px] border transition truncate',
        statusMeta.color,
        statusMeta.bg,
        statusMeta.border,
        event.isOverdue && 'ring-1 ring-rose-400/60',
        compact ? 'leading-tight' : 'py-1'
      )}
      title={`${event.title} · ${event.projectName}`}
    >
      <div className="flex items-center gap-1 min-w-0">
        <span
          className={cn('h-1.5 w-1.5 rounded-full shrink-0', TASK_PRIORITY_META[event.priority].color.replace('text-', 'bg-'))}
        />
        <span className="truncate">{event.title}</span>
      </div>
      {!compact && (
        <p className="opacity-70 truncate mt-0.5">{event.projectName}</p>
      )}
    </button>
  )
}
