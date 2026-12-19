import { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Play, Square, X, Clock } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { timersApi } from '../api/timersApi'

function formatElapsed(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':')
}

export function TimerWidget() {
  const qc = useQueryClient()
  const [tick, setTick] = useState(0)

  const { data: timer } = useQuery({
    queryKey: ['timer', 'active'],
    queryFn: timersApi.active,
    refetchInterval: 60_000,
  })

  // ثانیه‌شمار
  useEffect(() => {
    if (!timer) return
    const id = setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(id)
  }, [timer])

  const stopMutation = useMutation({
    mutationFn: () => timersApi.stop({}),
    onSuccess: () => {
      toast.success('تایمر متوقف شد')
      qc.invalidateQueries({ queryKey: ['timer', 'active'] })
      qc.invalidateQueries({ queryKey: ['time-entries'] })
    },
    onError: () => toast.error('خطا در توقف تایمر'),
  })

  const cancelMutation = useMutation({
    mutationFn: () => timersApi.cancel(),
    onSuccess: () => {
      toast.success('تایمر لغو شد')
      qc.invalidateQueries({ queryKey: ['timer', 'active'] })
    },
    onError: () => toast.error('خطا در لغو تایمر'),
  })

  if (!timer) {
    return (
      <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
        <Clock className="h-3.5 w-3.5" />
        <span>تایمری فعال نیست</span>
      </div>
    )
  }

  // elapsed = base + (now - started)
  const base = timer.elapsedSeconds || 0
  const started = new Date(timer.startedAt).getTime()
  const drift = Math.max(0, Math.floor((Date.now() - started) / 1000))
  const elapsed = base + drift + tick - tick + tick // tick force re-render

  return (
    <div className="flex items-center gap-2 glass rounded-full border border-primary/30 px-2.5 py-1">
      <button
        className="flex items-center gap-1.5 text-xs max-w-[180px]"
        title={timer.taskTitle}
        onClick={() => {
          window.location.href = `/projects`
        }}
      >
        <span className="h-2 w-2 rounded-full bg-rose-400 animate-pulse shrink-0" />
        <span className="truncate">{timer.taskTitle}</span>
      </button>
      <span dir="ltr" className="text-xs font-mono text-primary">
        {formatElapsed(elapsed)}
      </span>
      <Button
        size="icon"
        variant="ghost"
        className="h-6 w-6 text-emerald-300 hover:bg-emerald-500/10"
        onClick={() => stopMutation.mutate()}
        disabled={stopMutation.isPending}
        title="توقف و ثبت زمان"
      >
        <Square className="h-3 w-3" />
      </Button>
      <Button
        size="icon"
        variant="ghost"
        className="h-6 w-6 text-rose-300 hover:bg-rose-500/10"
        onClick={() => cancelMutation.mutate()}
        disabled={cancelMutation.isPending}
        title="لغو بدون ثبت"
      >
        <X className="h-3 w-3" />
      </Button>
    </div>
  )
}

export function StartTimerButton({ taskId, disabled }: { taskId: string; disabled?: boolean }) {
  const qc = useQueryClient()

  const startMutation = useMutation({
    mutationFn: () => timersApi.start({ taskId }),
    onSuccess: () => {
      toast.success('تایمر شروع شد')
      qc.invalidateQueries({ queryKey: ['timer', 'active'] })
    },
    onError: () => toast.error('خطا در شروع تایمر'),
  })

  return (
    <Button
      variant="outline"
      size="sm"
      className="gap-1"
      onClick={() => startMutation.mutate()}
      disabled={disabled || startMutation.isPending}
    >
      <Play className="h-3 w-3" />
      شروع تایمر
    </Button>
  )
}
