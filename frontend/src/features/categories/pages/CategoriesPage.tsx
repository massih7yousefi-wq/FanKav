import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Tags, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { categoriesApi } from '../api/categoriesApi'
import { CategoryCard } from '../components/CategoryCard'
import { CategoryFormModal } from '../components/CategoryFormModal'
import type { CategoryDto } from '../types'

export function CategoriesPage() {
  const qc = useQueryClient()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<CategoryDto | null>(null)
  const [deleting, setDeleting] = useState<CategoryDto | null>(null)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.list,
  })

  const removeMutation = useMutation({
    mutationFn: (id: string) => categoriesApi.remove(id),
    onSuccess: () => {
      toast.success('دسته‌بندی حذف شد')
      qc.invalidateQueries({ queryKey: ['categories'] })
      setDeleting(null)
    },
    onError: () => toast.error('خطا در حذف دسته‌بندی'),
  })

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (c: CategoryDto) => {
    setEditing(c)
    setFormOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Tags className="h-6 w-6 text-primary" />
          <div>
            <h1 className="text-2xl font-semibold">دسته‌بندی‌ها</h1>
            <p className="text-sm text-muted-foreground">مدیریت دسته‌بندی پروژه‌ها</p>
          </div>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          دسته‌بندی جدید
        </Button>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin ml-2" />
          در حال بارگذاری...
        </div>
      )}

      {isError && (
        <div className="glass rounded-2xl border border-rose-500/30 p-6 text-center text-rose-300">
          خطا در دریافت دسته‌بندی‌ها
        </div>
      )}

      {!isLoading && !isError && data && data.length === 0 && (
        <div className="glass rounded-2xl border border-white/10 p-12 text-center">
          <Tags className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground mb-4">هنوز دسته‌بندی‌ای ثبت نشده</p>
          <Button onClick={openCreate} className="gap-2">
            <Plus className="h-4 w-4" />
            اولین دسته‌بندی
          </Button>
        </div>
      )}

      {!isLoading && !isError && data && data.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.map((c) => (
            <CategoryCard key={c.id} category={c} onEdit={openEdit} onDelete={setDeleting} />
          ))}
        </div>
      )}

      <CategoryFormModal open={formOpen} onOpenChange={setFormOpen} category={editing} />

      <Dialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <DialogContent className="glass border-white/10">
          <DialogHeader>
            <DialogTitle>حذف دسته‌بندی</DialogTitle>
            <DialogDescription>
              آیا از حذف «{deleting?.name}» مطمئن هستید؟ این عملیات برگشت‌پذیر نیست.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleting(null)} disabled={removeMutation.isPending}>
              انصراف
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleting && removeMutation.mutate(deleting.id)}
              disabled={removeMutation.isPending}
            >
              {removeMutation.isPending ? 'در حال حذف...' : 'حذف'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
