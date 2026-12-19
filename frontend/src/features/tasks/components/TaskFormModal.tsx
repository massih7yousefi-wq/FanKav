import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { JalaliDatePicker } from '@/shared/components/JalaliDatePicker'
import {
  TASK_PRIORITY_META, TASK_STATUS_META, type TaskPriority, type TaskStatus,
} from '@/lib/enums'
import { projectsApi } from '@/features/projects/api/projectsApi'
import { tasksApi } from '../api/tasksApi'
import type { TaskDetailDto } from '../types'

const schema = z.object({
  title: z.string().min(2, 'عنوان حداقل ۲ کاراکتر').max(200),
  description: z.string().max(5000).optional().or(z.literal('')),
  projectId: z.string().min(1, 'پروژه را انتخاب کنید'),
  status: z.number(),
  priority: z.number(),
  assigneeIds: z.array(z.string()),
  startDate: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  estimatedMinutes: z.string().optional().or(z.literal('')),
})

type FormValues = z.infer<typeof schema>

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId?: string
  task?: TaskDetailDto | null
  onSuccess?: (id: string) => void
}

export function TaskFormModal({ open, onOpenChange, projectId, task, onSuccess }: Props) {
  const qc = useQueryClient()
  const isEdit = !!task

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsApi.list(),
    enabled: open && !projectId,
  })

  const effectiveProjectId = projectId ?? task?.projectId ?? ''

  const { data: members = [] } = useQuery({
    queryKey: ['project-members', effectiveProjectId],
    queryFn: () => projectsApi.listMembers(effectiveProjectId),
    enabled: !!effectiveProjectId && open,
  })

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      description: '',
      projectId: projectId ?? '',
      status: 1,
      priority: 1,
      assigneeIds: [],
      startDate: null,
      dueDate: null,
      estimatedMinutes: '',
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        title: task?.title ?? '',
        description: task?.description ?? '',
        projectId: task?.projectId ?? projectId ?? '',
        status: task?.status ?? 1,
        priority: task?.priority ?? 1,
        assigneeIds: task?.assignees.map((a) => a.userId) ?? [],
        startDate: task?.startDate ?? null,
        dueDate: task?.dueDate ?? null,
        estimatedMinutes: task?.estimatedMinutes ? String(task.estimatedMinutes) : '',
      })
    }
  }, [open, task, projectId, form])

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const base = {
        title: values.title.trim(),
        description: values.description?.trim() || null,
        status: values.status as TaskStatus,
        priority: values.priority as TaskPriority,
        assigneeIds: values.assigneeIds,
        startDate: values.startDate ?? null,
        dueDate: values.dueDate ?? null,
        estimatedMinutes: values.estimatedMinutes ? Number(values.estimatedMinutes) : null,
      }

      if (isEdit && task) {
        await tasksApi.update(task.id, {
          ...base,
          labels: task.labels.map((l) => ({ name: l.name, color: l.color ?? null })),
          parentTaskId: task.parentTaskId ?? null,
          actualMinutes: task.actualMinutes ?? null,
        })
        return task.id
      }

      const created = await tasksApi.create({
        ...base,
        projectId: values.projectId,
        labels: [],
        checklistItems: [],
      })
      return created.id
    },
    onSuccess: (id) => {
      toast.success(isEdit ? 'وظیفه ویرایش شد' : 'وظیفه ایجاد شد')
      qc.invalidateQueries({ queryKey: ['tasks'] })
      qc.invalidateQueries({ queryKey: ['project', task?.projectId ?? projectId] })
      onOpenChange(false)
      onSuccess?.(id)
    },
    onError: () => toast.error('خطا در ذخیره وظیفه'),
  })

  const onSubmit = form.handleSubmit((v) => mutation.mutate(v))
  const selectedProjectId = form.watch('projectId')
  const assigneeIds = form.watch('assigneeIds')

  const membersForAssign = effectiveProjectId ? members : selectedProjectId ? members : []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-white/10 max-h-[90vh] overflow-visible">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'ویرایش وظیفه' : 'وظیفه جدید'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">عنوان *</Label>
            <Input id="title" {...form.register('title')} />
            {form.formState.errors.title && (
              <p className="text-xs text-rose-400">{form.formState.errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">توضیحات</Label>
            <Textarea id="description" rows={3} {...form.register('description')} />
          </div>

          {!projectId && !isEdit && (
            <div className="space-y-2">
              <Label>پروژه *</Label>
              <Select
                value={selectedProjectId || undefined}
                onValueChange={(v) => v && form.setValue('projectId', v, { shouldValidate: true })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب پروژه" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.projectId && (
                <p className="text-xs text-rose-400">{form.formState.errors.projectId.message}</p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>وضعیت</Label>
              <Select
                value={String(form.watch('status'))}
                onValueChange={(v) => v && form.setValue('status', Number(v))}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(Object.keys(TASK_STATUS_META) as unknown as TaskStatus[]).map((s) => (
                    <SelectItem key={s} value={String(s)}>{TASK_STATUS_META[s].label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>اولویت</Label>
              <Select
                value={String(form.watch('priority'))}
                onValueChange={(v) => v && form.setValue('priority', Number(v))}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(Object.keys(TASK_PRIORITY_META) as unknown as TaskPriority[]).map((p) => (
                    <SelectItem key={p} value={String(p)}>{TASK_PRIORITY_META[p].label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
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
                    placeholder="انتخاب تاریخ شروع"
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
                    placeholder="انتخاب تاریخ پایان"
                  />
                )}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="estimatedMinutes">زمان تخمینی (دقیقه)</Label>
            <Input id="estimatedMinutes" type="number" min={0} dir="ltr" {...form.register('estimatedMinutes')} />
          </div>

          {membersForAssign.length > 0 && (
            <div className="space-y-2">
              <Label>مسئولین</Label>
              <div className="rounded-xl border border-white/10 max-h-40 overflow-y-auto divide-y divide-white/5">
                {membersForAssign.map((m) => {
                  const checked = assigneeIds.includes(m.userId)
                  return (
                    <label key={m.id} className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-white/5">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(c) => {
                          const next = c === true
                            ? [...assigneeIds, m.userId]
                            : assigneeIds.filter((x) => x !== m.userId)
                          form.setValue('assigneeIds', next)
                        }}
                      />
                      <span className="text-sm">{m.userFullName}</span>
                    </label>
                  )
                })}
              </div>
            </div>
          )}

          {effectiveProjectId && members.length === 0 && open && (
            <div className="text-xs text-muted-foreground flex items-center gap-2">
              <Loader2 className="h-3 w-3 animate-spin" /> در حال بارگذاری اعضا...
            </div>
          )}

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


