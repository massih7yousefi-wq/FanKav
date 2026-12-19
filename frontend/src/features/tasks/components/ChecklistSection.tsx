import { useState } from 'react'
import { toast } from 'sonner'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, Check, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { tasksApi } from '../api/tasksApi'

interface Props {
  taskId: string
  canEdit: boolean
}

export function ChecklistSection({ taskId, canEdit }: Props) {
  const qc = useQueryClient()
  const [text, setText] = useState('')

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['checklist', taskId],
    queryFn: () => tasksApi.listChecklist(taskId),
    enabled: !!taskId,
  })

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['checklist', taskId] })
    qc.invalidateQueries({ queryKey: ['task', taskId] })
    qc.invalidateQueries({ queryKey: ['tasks'] })
  }

  const addMutation = useMutation({
    mutationFn: (t: string) => tasksApi.addChecklistItem(taskId, { text: t }),
    onSuccess: () => {
      setText('')
      invalidate()
    },
    onError: () => toast.error('خطا در افزودن آیتم'),
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, isDone }: { id: string; isDone: boolean }) =>
      tasksApi.toggleChecklistItem(taskId, id, { isDone }),
    onSuccess: invalidate,
    onError: () => toast.error('خطا در تغییر وضعیت'),
  })

  const removeMutation = useMutation({
    mutationFn: (id: string) => tasksApi.removeChecklistItem(taskId, id),
    onSuccess: invalidate,
    onError: () => toast.error('خطا در حذف آیتم'),
  })

  const done = items.filter((i) => i.isDone).length
  const total = items.length

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-sm">چک‌لیست</h3>
        {total > 0 && (
          <span className="text-xs text-muted-foreground">{done}/{total}</span>
        )}
      </div>

      {total > 0 && (
        <div className="h-1 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${total ? (done / total) * 100 : 0}%` }}
          />
        </div>
      )}

      {isLoading ? (
        <div className="text-xs text-muted-foreground flex items-center gap-2">
          <Loader2 className="h-3 w-3 animate-spin" /> در حال بارگذاری...
        </div>
      ) : (
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-2 group py-1">
              <Checkbox
                checked={item.isDone}
                disabled={!canEdit || toggleMutation.isPending}
                onCheckedChange={(c) => toggleMutation.mutate({ id: item.id, isDone: c === true })}
              />
              <span className={`flex-1 text-sm ${item.isDone ? 'line-through text-muted-foreground' : ''}`}>
                {item.text}
              </span>
              {canEdit && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 opacity-0 group-hover:opacity-100 text-rose-400"
                  onClick={() => removeMutation.mutate(item.id)}
                  disabled={removeMutation.isPending}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}

      {canEdit && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (text.trim().length > 0) addMutation.mutate(text.trim())
          }}
          className="flex items-center gap-2"
        >
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="آیتم جدید..."
            className="h-8 text-sm"
          />
          <Button type="submit" size="sm" disabled={!text.trim() || addMutation.isPending} className="gap-1">
            {addMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
            افزودن
          </Button>
        </form>
      )}

      {total > 0 && done === total && (
        <div className="flex items-center gap-1 text-xs text-emerald-400">
          <Check className="h-3 w-3" /> همه آیتم‌ها انجام شد
        </div>
      )}
    </section>
  )
}
