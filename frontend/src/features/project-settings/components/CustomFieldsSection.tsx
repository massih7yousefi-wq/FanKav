import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Loader2, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { CustomFieldType } from '@/lib/enums'
import { projectSettingsApi } from '../api/projectSettingsApi'

const TYPE_LABELS: Record<number, string> = {
  0: 'متن',
  1: 'عدد',
  2: 'تاریخ',
  3: 'بله/خیر',
  4: 'انتخابی',
  5: 'چندانتخابی',
  6: 'لینک',
}

export function CustomFieldsSection({ projectId, canManage }: { projectId: string; canManage: boolean }) {
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [type, setType] = useState<number>(CustomFieldType.Text)
  const [isRequired, setIsRequired] = useState(false)
  const [optionsText, setOptionsText] = useState('')

  const { data = [], isLoading } = useQuery({
    queryKey: ['custom-fields', projectId],
    queryFn: () => projectSettingsApi.listCustomFields(projectId),
  })

  const createMutation = useMutation({
    mutationFn: () =>
      projectSettingsApi.createCustomField(projectId, {
        name: name.trim(),
        type: type as CustomFieldType,
        isRequired,
        order: data.length,
        options: optionsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    onSuccess: () => {
      toast.success('فیلد سفارشی اضافه شد')
      qc.invalidateQueries({ queryKey: ['custom-fields', projectId] })
      setOpen(false)
      setName('')
      setOptionsText('')
      setIsRequired(false)
      setType(CustomFieldType.Text)
    },
    onError: () => toast.error('خطا در ثبت فیلد'),
  })

  const removeMutation = useMutation({
    mutationFn: (id: string) => projectSettingsApi.removeCustomField(projectId, id),
    onSuccess: () => {
      toast.success('فیلد حذف شد')
      qc.invalidateQueries({ queryKey: ['custom-fields', projectId] })
    },
    onError: () => toast.error('خطا در حذف'),
  })

  const needsOptions = type === CustomFieldType.Select || type === CustomFieldType.MultiSelect

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium">فیلدهای سفارشی</h3>
          <p className="text-xs text-muted-foreground">فیلدهای اضافی برای وظایف</p>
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
        <p className="text-xs text-muted-foreground py-2">فیلدی ثبت نشده</p>
      ) : (
        <ul className="space-y-1">
          {data.map((f) => (
            <li key={f.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/5 group">
              <span className="text-sm flex-1">{f.name}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-muted-foreground">
                {TYPE_LABELS[f.type]}
              </span>
              {f.isRequired && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300">الزامی</span>
              )}
              {canManage && (
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 text-rose-400 opacity-0 group-hover:opacity-100"
                  onClick={() => removeMutation.mutate(f.id)}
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
            <DialogTitle>فیلد سفارشی جدید</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="fname">نام *</Label>
              <Input id="fname" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>نوع</Label>
              <Select value={String(type)} onValueChange={(v) => v && setType(Number(v))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(TYPE_LABELS).map(([k, l]) => (
                    <SelectItem key={k} value={k}>{l}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {needsOptions && (
              <div className="space-y-1">
                <Label htmlFor="fopt">گزینه‌ها (با کاما جدا کنید)</Label>
                <Input id="fopt" value={optionsText} onChange={(e) => setOptionsText(e.target.value)} placeholder="A, B, C" />
              </div>
            )}
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox checked={isRequired} onCheckedChange={(c) => setIsRequired(c === true)} />
              <span className="text-sm">الزامی</span>
            </label>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>انصراف</Button>
            <Button onClick={() => createMutation.mutate()} disabled={!name.trim() || createMutation.isPending}>
              {createMutation.isPending ? 'در حال ذخیره...' : 'افزودن'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

