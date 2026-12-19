import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, FolderKanban, Loader2, Search } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { projectsApi } from '../api/projectsApi'
import { ProjectCard } from '../components/ProjectCard'
import { ProjectFormModal } from '../components/ProjectFormModal'
import type { ProjectDto } from '../types'

export function ProjectsPage() {
  const qc = useQueryClient()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<ProjectDto | null>(null)
  const [deleting, setDeleting] = useState<ProjectDto | null>(null)
  const [search, setSearch] = useState('')

  const { data, isLoading, isError } = useQuery({
    queryKey: ['projects', search],
    queryFn: () => projectsApi.list(undefined, search || undefined),
  })

  const removeMutation = useMutation({
    mutationFn: (id: string) => projectsApi.remove(id),
    onSuccess: () => {
      toast.success('پروژه حذف شد')
      qc.invalidateQueries({ queryKey: ['projects'] })
      setDeleting(null)
    },
    onError: () => toast.error('خطا در حذف پروژه'),
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <FolderKanban className="h-6 w-6 text-primary" />
          <div>
            <h1 className="text-2xl font-semibold">پروژه‌ها</h1>
            <p className="text-sm text-muted-foreground">مدیریت پروژه‌های سازمان</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو..."
              className="pr-9 w-56"
            />
          </div>
          <Button onClick={() => { setEditing(null); setFormOpen(true) }} className="gap-2">
            <Plus className="h-4 w-4" />
            پروژه جدید
          </Button>
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin ml-2" />
          در حال بارگذاری...
        </div>
      )}

      {isError && (
        <div className="glass rounded-2xl border border-rose-500/30 p-6 text-center text-rose-300">
          خطا در دریافت پروژه‌ها
        </div>
      )}

      {!isLoading && !isError && data && data.length === 0 && (
        <div className="glass rounded-2xl border border-white/10 p-12 text-center">
          <FolderKanban className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground mb-4">هنوز پروژه‌ای ثبت نشده</p>
          <Button onClick={() => { setEditing(null); setFormOpen(true) }} className="gap-2">
            <Plus className="h-4 w-4" />
            اولین پروژه
          </Button>
        </div>
      )}

      {!isLoading && !isError && data && data.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.map((p) => (
            <ProjectCard
              key={p.id}
              project={p}
              onEdit={(x) => { setEditing(x); setFormOpen(true) }}
              onDelete={setDeleting}
            />
          ))}
        </div>
      )}

      <ProjectFormModal open={formOpen} onOpenChange={setFormOpen} project={editing} />

      <Dialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <DialogContent className="glass border-white/10">
          <DialogHeader>
            <DialogTitle>حذف پروژه</DialogTitle>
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
