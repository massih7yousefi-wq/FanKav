import { useRef } from 'react'
import { toast } from 'sonner'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Paperclip, Download, Trash2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/context/AuthContext'
import { jalaliDate } from '@/lib/date'
import { tasksApi } from '../api/tasksApi'

interface Props {
  taskId: string
  canEdit: boolean
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export function AttachmentsSection({ taskId, canEdit }: Props) {
  const qc = useQueryClient()
  const { hasRole } = useAuth()
  const fileRef = useRef<HTMLInputElement>(null)

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['attachments', taskId],
    queryFn: () => tasksApi.listAttachments(taskId),
    enabled: !!taskId,
  })

  const uploadMutation = useMutation({
    mutationFn: (file: File) => tasksApi.uploadAttachment(taskId, file),
    onSuccess: () => {
      toast.success('فایل آپلود شد')
      qc.invalidateQueries({ queryKey: ['attachments', taskId] })
      qc.invalidateQueries({ queryKey: ['task', taskId] })
      if (fileRef.current) fileRef.current.value = ''
    },
    onError: () => toast.error('خطا در آپلود فایل'),
  })

  const removeMutation = useMutation({
    mutationFn: (id: string) => tasksApi.removeAttachment(taskId, id),
    onSuccess: () => {
      toast.success('فایل حذف شد')
      qc.invalidateQueries({ queryKey: ['attachments', taskId] })
    },
    onError: () => toast.error('خطا در حذف فایل'),
  })

  const download = async (id: string, name: string) => {
    try {
      const blob = await tasksApi.downloadAttachment(taskId, id)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = name
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      toast.error('خطا در دانلود فایل')
    }
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-sm">پیوست‌ها</h3>
        {canEdit && (
          <>
            <input
              ref={fileRef}
              type="file"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) {
                  if (f.size > 20 * 1024 * 1024) {
                    toast.error('حداکثر حجم فایل ۲۰ مگابایت است')
                    return
                  }
                  uploadMutation.mutate(f)
                }
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1"
              onClick={() => fileRef.current?.click()}
              disabled={uploadMutation.isPending}
            >
              {uploadMutation.isPending ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Paperclip className="h-3 w-3" />
              )}
              آپلود
            </Button>
          </>
        )}
      </div>

      {isLoading ? (
        <div className="text-xs text-muted-foreground flex items-center gap-2">
          <Loader2 className="h-3 w-3 animate-spin" /> در حال بارگذاری...
        </div>
      ) : items.length === 0 ? (
        <p className="text-xs text-muted-foreground">پیوستی وجود ندارد</p>
      ) : (
        <ul className="space-y-1">
          {items.map((a) => {
            const canDelete = canEdit || hasRole('Admin')
            return (
              <li key={a.id} className="flex items-center gap-2 group py-1.5 px-2 rounded-lg hover:bg-white/5">
                <Paperclip className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{a.fileName}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {formatBytes(a.fileSizeBytes)} · {a.uploadedByName} · {jalaliDate(a.uploadedAt)}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => download(a.id, a.fileName)}
                >
                  <Download className="h-3 w-3" />
                </Button>
                {canDelete && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 opacity-0 group-hover:opacity-100 text-rose-400"
                    onClick={() => removeMutation.mutate(a.id)}
                    disabled={removeMutation.isPending}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
