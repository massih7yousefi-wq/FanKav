import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2, Plus, Trash2, Clock } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/features/auth/context/AuthContext'
import { jalaliDate, jalaliDateTime } from '@/lib/date'
import { timersApi } from '../api/timersApi'

interface Props {
  taskId: string
  canEdit: boolean
}

export function TimeEntriesSection({ taskId, canEdit }: Props) {
  const qc = useQueryClient()
  const { user, hasRole } = useAuth()
  const [minutes, setMinutes] = useState('')
  const [description, setDescription] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['time-entries', taskId],
    queryFn: () => timersApi.listTimeEntries(taskId),
    enabled: !!taskId,
  })

  const addMutation = useMutation({
    mutationFn: () =>
      timersApi.addTimeEntry(taskId, {
        minutes: Number(minutes),
        description: description.trim() || null,
      }),
    onSuccess: () => {
      toast.success('زمان ثبت شد')
      qc.invalidateQueries({ queryKey: ['time-entries', taskId] })
      qc.invalidateQueries({ queryKey: ['task', taskId] })
      setMinutes('')
      setDescription('')
    },
    onError: () => toast.error('خطا در ثبت زمان'),
  })

  const removeMutation = useMutation({
    mutationFn: (id: string) => timersApi.removeTimeEntry(taskId, id),
    onSuccess: () => {
      toast.success('زمان حذف شد')
      qc.invalidateQueries({ queryKey: ['time-entries', taskId] })
    },
    onError: () => toast.error('خطا در حذف'),
  })

  if (isLoading) {
    return (
      <div className="text-xs text-muted-foreground flex items-center gap-2">
        <Loader2 className="h-3 w-3 animate-spin" /> در حال بارگذاری زمان‌ها...
      </div>
    )
  }

  const summary = data ?? {
    totalEstimatedMinutes: 0,
    totalActualMinutes: 0,
    remainingMinutes: 0,
    percentComplete: 0,
    entries: [],
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-sm flex items-center gap-1">
          <Clock className="h-4 w-4" />
          زمان‌ها
        </h3>
        <span className="text-xs text-muted-foreground">
          {summary.totalActualMinutes} / {summary.totalEstimatedMinutes} دقیقه
        </span>
      </div>

      {summary.totalEstimatedMinutes > 0 && (
        <div className="h-1 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${Math.min(100, summary.percentComplete)}%` }}
          />
        </div>
      )}

      {summary.entries.length === 0 ? (
        <p className="text-xs text-muted-foreground">زمانی ثبت نشده</p>
      ) : (
        <ul className="space-y-1">
          {summary.entries.map((e) => {
            const canDelete = e.userId === user?.id || hasRole('Admin')
            return (
              <li key={e.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/5 group text-xs">
                <span className="font-mono text-primary shrink-0" dir="ltr">
                  {e.minutes}m
                </span>
                <div className="flex-1 min-w-0">
                  <p className="truncate">{e.description || 'بدون توضیح'}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {e.userFullName} · {jalaliDateTime(e.loggedAt)}
                  </p>
                </div>
                {canDelete && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6 text-rose-400 opacity-0 group-hover:opacity-100"
                    onClick={() => removeMutation.mutate(e.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {canEdit && (
        <div className="space-y-2 pt-2 border-t border-white/5">
          <div className="grid grid-cols-[100px_1fr_auto] gap-2 items-end">
            <div className="space-y-1">
              <Label htmlFor="minutes" className="text-xs">دقیقه</Label>
              <Input
                id="minutes"
                type="number"
                min={1}
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                dir="ltr"
                className="h-8"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="desc" className="text-xs">توضیح</Label>
              <Input
                id="desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="h-8"
                placeholder="اختیاری"
              />
            </div>
            <Button
              size="sm"
              onClick={() => addMutation.mutate()}
              disabled={!minutes || Number(minutes) <= 0 || addMutation.isPending}
              className="gap-1 h-8"
            >
              {addMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
              ثبت
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground">
            امروز: {jalaliDate(new Date())}
          </p>
        </div>
      )}
    </section>
  )
}
