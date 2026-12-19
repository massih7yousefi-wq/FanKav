import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Loader2, Play } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { TASK_PRIORITY_META, type TaskPriority } from '@/lib/enums'
import { projectSettingsApi } from '../api/projectSettingsApi'
import { useMutation } from '@tanstack/react-query'

export function TemplatesSection({ projectId, canManage }: { projectId: string; canManage: boolean }) {
  const navigate = useNavigate()
  const { data = [], isLoading } = useQuery({
    queryKey: ['templates', projectId],
    queryFn: () => projectSettingsApi.listTemplates(projectId),
  })

  const applyMutation = useMutation({
    mutationFn: (templateId: string) => projectSettingsApi.applyTemplate(templateId, {}),
    onSuccess: (res) => {
      toast.success('وظیفه از قالب ساخته شد')
      navigate(`/projects/${projectId}`)
      // میتوانیم به تسک جدید هدایت کنیم: `/projects/${projectId}?task=${res.taskId}`
      void res
    },
    onError: () => toast.error('خطا در ساخت وظیفه از قالب'),
  })

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-medium">قالب‌های وظیفه</h3>
        <p className="text-xs text-muted-foreground">ساخت سریع وظیفه از قالب</p>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-3 w-3 animate-spin" /> در حال بارگذاری...
        </div>
      ) : data.length === 0 ? (
        <p className="text-xs text-muted-foreground py-2">
          قالبی ثبت نشده {canManage ? '— قالب از طریق API یا نسخه بعدی' : ''}
        </p>
      ) : (
        <ul className="space-y-2">
          {data.map((t) => (
            <li key={t.id} className="glass rounded-xl border border-white/10 p-3 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{t.name}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {t.title} · {TASK_PRIORITY_META[t.priority as TaskPriority].label}
                  {t.checklistItems.length > 0 && ` · ${t.checklistItems.length} آیتم`}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="gap-1 shrink-0"
                onClick={() => applyMutation.mutate(t.id)}
                disabled={applyMutation.isPending}
              >
                <Play className="h-3 w-3" /> استفاده
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
