import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { JalaliDatePicker } from '@/shared/components/JalaliDatePicker'
import { categoriesApi } from '@/features/categories/api/categoriesApi'
import { projectsApi } from '../api/projectsApi'
import type { ProjectDto } from '../types'

const schema = z.object({
  name: z.string().min(2, 'نام حداقل ۲ کاراکتر').max(100, 'نام حداکثر ۱۰۰ کاراکتر'),
  description: z.string().max(1000).optional().or(z.literal('')),
  color: z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'کد رنگ معتبر نیست').optional().or(z.literal('')),
  categoryId: z.string().min(1, 'دسته‌بندی را انتخاب کنید'),
  startDate: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  isPrivate: z.boolean().optional(),
})

type FormValues = z.infer<typeof schema>

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  project?: ProjectDto | null
}

const PRESET_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']

export function ProjectFormModal({ open, onOpenChange, project }: Props) {
  const qc = useQueryClient()
  const isEdit = !!project

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.list,
    enabled: open,
  })

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      description: '',
      color: '#3b82f6',
      categoryId: '',
      startDate: null,
      dueDate: null,
      isPrivate: false,
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        name: project?.name ?? '',
        description: project?.description ?? '',
        color: project?.color ?? '#3b82f6',
        categoryId: project?.categoryId ?? '',
        startDate: project?.startDate ?? null,
        dueDate: project?.dueDate ?? null,
        isPrivate: project?.isPrivate ?? false,
      })
    }
  }, [open, project, form])

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const payload = {
        name: values.name.trim(),
        description: values.description?.trim() || null,
        color: values.color?.trim() || null,
        categoryId: values.categoryId,
        startDate: values.startDate ?? null,
        dueDate: values.dueDate ?? null,
        isPrivate: values.isPrivate ?? false,
      }
      if (isEdit && project) await projectsApi.update(project.id, payload)
      else await projectsApi.create(payload)
    },
    onSuccess: () => {
      toast.success(isEdit ? 'پروژه ویرایش شد' : 'پروژه ایجاد شد')
      qc.invalidateQueries({ queryKey: ['projects'] })
      onOpenChange(false)
    },
    onError: () => toast.error('خطا در ذخیره پروژه'),
  })

  const onSubmit = form.handleSubmit((v) => mutation.mutate(v))
  const selectedColor = form.watch('color')
  const categoryId = form.watch('categoryId')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-white/10 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'ویرایش پروژه' : 'پروژه جدید'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">نام پروژه *</Label>
            <Input id="name" {...form.register('name')} placeholder="مثلاً بازطراحی وب‌سایت" />
            {form.formState.errors.name && (
              <p className="text-xs text-rose-400">{form.formState.errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">توضیحات</Label>
            <Textarea id="description" rows={3} {...form.register('description')} />
          </div>

          <div className="space-y-2">
            <Label>دسته‌بندی *</Label>
            <Select
              value={categoryId || undefined}
              onValueChange={(v) => { if (v) form.setValue('categoryId', v, { shouldValidate: true }) }}
            >
              <SelectTrigger><SelectValue placeholder="انتخاب دسته‌بندی" /></SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.categoryId && (
              <p className="text-xs text-rose-400">{form.formState.errors.categoryId.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="startDate">تاریخ شروع</Label>
              <Controller
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <JalaliDatePicker
                    id="startDate"
                    value={field.value ?? null}
                    onChange={(iso) => field.onChange(iso)}
                  />
                )}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueDate">تاریخ پایان</Label>
              <Controller
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <JalaliDatePicker
                    id="dueDate"
                    value={field.value ?? null}
                    onChange={(iso) => field.onChange(iso)}
                  />
                )}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="color">رنگ</Label>
            <div className="flex items-center gap-2">
              <Input id="color" placeholder="#3b82f6" {...form.register('color')} className="flex-1" dir="ltr" />
              <div className="flex flex-wrap gap-1">
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => form.setValue('color', c, { shouldValidate: true })}
                    className={`h-6 w-6 rounded-full border-2 transition ${
                      selectedColor === c ? 'border-white scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/10 px-3 py-2">
            <div>
              <Label htmlFor="isPrivate" className="cursor-pointer">پروژه خصوصی</Label>
              <p className="text-xs text-muted-foreground">فقط اعضا می‌توانند ببینند</p>
            </div>
            <Checkbox
              id="isPrivate"
              checked={form.watch('isPrivate') ?? false}
              onCheckedChange={(c) => form.setValue('isPrivate', c === true)}
            />
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={mutation.isPending}>
              انصراف
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'در حال ذخیره...' : isEdit ? 'ذخیره' : 'ایجاد'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}



