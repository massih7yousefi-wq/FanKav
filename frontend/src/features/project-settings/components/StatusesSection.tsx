import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Loader2, Trash2, Check, Star } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { projectSettingsApi } from '../api/projectSettingsApi'

export function StatusesSection({ projectId, canManage }: { projectId: string; canManage: boolean }) {
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [color, setColor] = useState('#3b82f6')
  const [isFinal, setIsFinal] = useState(false)

  const { data = [], isLoading } = useQuery({
    queryKey: ['statuses', projectId],
    queryFn: () => projectSettingsApi.listStatuses(projectId),
  })

  const createMutation = useMutation({
    mutationFn: () =>
      projectSettingsApi.createStatus(projectId, {
        name: name.trim(),
        color,
        order: data.length,
        isFinal,
      }),
    onSuccess: () => {
      toast.success('وضعیت اضافه شد')
      qc.invalidateQueries({ queryKey: ['statuses', projectId] })
      setOpen(false)
      setName('')
      setColor('#3b82f6')
      setIsFinal(false)
    },
    onError: () => toast.error('خطا در ثبت وضعیت'),
  })

  const removeMutation = useMutation({
    mutationFn: (id: string) => projectSettingsApi.removeStatus(projectId, id),
    onSuccess: () => {
      toast.success('وضعیت حذف شد')
      qc.invalidateQueries({ queryKey: ['statuses', projectId] })
    },
    onError: () => toast.error('خطا در حذف'),
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium">وضعیت‌های سفارشی</h3>
          <p className="text-xs text-muted-foreground">وضعیت‌های مخصوص این پروژه</p>
        </div>
        {canManage && (
          <Button size="sm" className="gap-1" onClick={() => setOpen(true)}>
            <Plus className="h-3 w-3" /> افزودن
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-3 w-3 animate-spin" /> در حال بارگذاری...
        </div>
      ) : data.length === 0 ? (
        <p className="text-xs text-muted-foreground py-2">وضعیت سفارشی ثبت نشده</p>
      ) : (
        <ul className="space-y-1">
          {data.map((s) => (
            <li key={s.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/5 group">
              <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
              <span className="text-sm flex-1">{s.name}</span>
              {s.isDefault && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/20 text-primary gap-0.5 flex items-center">
                  <Star className="h-2.5 w-2.5" /> پیش‌فرض
                </span>
              )}
              {s.isFinal && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 gap-0.5 flex items-center">
                  <Check className="h-2.5 w-2.5" /> نهایی
                </span>
              )}
              {canManage && !s.isDefault && (
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 text-rose-400 opacity-0 group-hover:opacity-100"
                  onClick={() => removeMutation.mutate(s.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="glass border-white/10">
          <DialogHeader>
            <DialogTitle>وضعیت جدید</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="sname">نام *</Label>
              <Input id="sname" value={name} onChange={(e) => setName(e.target.value)} placeholder="مثلاً در انتظار تایید" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="scolor">رنگ</Label>
              <div className="flex gap-2">
                <Input id="scolor" type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-16 p-1 h-9" />
                <Input value={color} onChange={(e) => setColor(e.target.value)} dir="ltr" />
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox checked={isFinal} onCheckedChange={(c) => setIsFinal(c === true)} />
              <span className="text-sm">وضعیت نهایی (پایان کار)</span>
            </label>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={createMutation.isPending}>انصراف</Button>
            <Button onClick={() => createMutation.mutate()} disabled={!name.trim() || createMutation.isPending}>
              {createMutation.isPending ? 'در حال ذخیره...' : 'افزودن'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
