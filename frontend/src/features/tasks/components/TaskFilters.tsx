import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { TASK_STATUS_META, TASK_PRIORITY_META, type TaskPriority, type TaskStatus } from '@/lib/enums'

export interface TaskFilterState {
  search: string
  status: TaskStatus | 'all'
  priority: TaskPriority | 'all'
  overdueOnly: boolean
}

export const emptyFilter: TaskFilterState = {
  search: '',
  status: 'all',
  priority: 'all',
  overdueOnly: false,
}

interface Props {
  value: TaskFilterState
  onChange: (next: TaskFilterState) => void
}

export function TaskFilters({ value, onChange }: Props) {
  const hasActive =
    value.search !== '' || value.status !== 'all' || value.priority !== 'all' || value.overdueOnly

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={value.search}
          onChange={(e) => onChange({ ...value, search: e.target.value })}
          placeholder="جستجوی وظیفه..."
          className="pr-9"
        />
      </div>

      <Select
        value={value.status === 'all' ? 'all' : String(value.status)}
        onValueChange={(v) =>
          v && onChange({ ...value, status: v === 'all' ? 'all' : (Number(v) as TaskStatus) })
        }
      >
        <SelectTrigger className="w-36">
          <SelectValue placeholder="وضعیت" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">همه وضعیت‌ها</SelectItem>
          {(Object.keys(TASK_STATUS_META) as unknown as TaskStatus[]).map((s) => (
            <SelectItem key={s} value={String(s)}>
              {TASK_STATUS_META[s].label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={value.priority === 'all' ? 'all' : String(value.priority)}
        onValueChange={(v) =>
          v && onChange({ ...value, priority: v === 'all' ? 'all' : (Number(v) as TaskPriority) })
        }
      >
        <SelectTrigger className="w-36">
          <SelectValue placeholder="اولویت" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">همه اولویت‌ها</SelectItem>
          {(Object.keys(TASK_PRIORITY_META) as unknown as TaskPriority[]).map((p) => (
            <SelectItem key={p} value={String(p)}>
              {TASK_PRIORITY_META[p].label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button
        type="button"
        variant={value.overdueOnly ? 'default' : 'outline'}
        size="sm"
        onClick={() => onChange({ ...value, overdueOnly: !value.overdueOnly })}
      >
        فقط عقب‌افتاده
      </Button>

      {hasActive && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="gap-1 text-muted-foreground"
          onClick={() => onChange(emptyFilter)}
        >
          <X className="h-3 w-3" />
          پاک کردن
        </Button>
      )}
    </div>
  )
}
