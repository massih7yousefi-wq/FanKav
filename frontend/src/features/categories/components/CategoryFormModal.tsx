import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { categoriesApi } from '../api/categoriesApi'
import type { CategoryDto } from '../types'

const schema = z.object({
  name: z.string().min(2, 'نام حداقل ۲ کاراکتر باشد').max(80, 'نام حداکثر ۸۰ کاراکتر'),
  description: z.string().max(500, 'توضیحات حداکثر ۵۰۰ کاراکتر').optional().or(z.literal('')),
  color: z
    .string()
    .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'کد رنگ معتبر نیست')
    .optional()
    .or(z.literal('')),
})

type FormValues = z.infer<typeof schema>

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  category?: CategoryDto | null
}

const PRESET_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b']

export function CategoryFormModal({ open, onOpenChange, category }: Props) {
  const qc = useQueryClient()
  const isEdit = !!category

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', description: '', color: '' },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        name: category?.name ?? '',
        description: category?.description ?? '',
        color: category?.color ?? '',
      })
    }
  }, [open, category, form])

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const payload = {
        name: values.name.trim(),
        description: values.description?.trim() || null,
        color: values.color?.trim() || null,
      }
      if (isEdit && category) {
        await categoriesApi.update(category.id, payload)
      } else {
        await categoriesApi.create(payload)
      }
    },
    onSuccess: () => {
      toast.success(isEdit ? 'دسته‌بندی ویرایش شد' : 'دسته‌بندی ایجاد شد')
      qc.invalidateQueries({ queryKey: ['categories'] })
      onOpenChange(false)
    },
    onError: () => toast.error('خطا در ذخیره دسته‌بندی'),
  })

  const onSubmit = form.handleSubmit((v) => mutation.mutate(v))
  const selectedColor = form.watch('color')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-white/10">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'ویرایش دسته‌بندی' : 'دسته‌بندی جدید'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">نام *</Label>
            <Input id="name" {...form.register('name')} placeholder="مثلاً طراحی، بازاریابی..." />
            {form.formState.errors.name && (
              <p className="text-xs text-rose-400">{form.formState.errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">توضیحات</Label>
            <Textarea id="description" rows={3} {...form.register('description')} placeholder="توضیح اختیاری" />
            {form.formState.errors.description && (
              <p className="text-xs text-rose-400">{form.formState.errors.description.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="color">رنگ</Label>
            <div className="flex items-center gap-2">
              <Input
                id="color"
                placeholder="#3b82f6"
                {...form.register('color')}
                className="flex-1"
                dir="ltr"
              />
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
                    aria-label={c}
                  />
                ))}
              </div>
            </div>
            {form.formState.errors.color && (
              <p className="text-xs text-rose-400">{form.formState.errors.color.message}</p>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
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
