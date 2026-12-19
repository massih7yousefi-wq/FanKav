import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2, Pencil, Trash2, Calendar, Clock, User, Flag, ListChecks, MessageSquare, GitBranch, Paperclip, Timer, Activity } from 'lucide-react'
import { toast } from 'sonner'
import {
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { jalaliDate } from '@/lib/date'
import { tasksApi } from '../api/tasksApi'
import { TaskFormModal } from './TaskFormModal'
import { TaskStatusBadge, TaskPriorityBadge } from './TaskStatusBadge'
import { ChecklistSection } from './ChecklistSection'
import { CommentsSection } from './CommentsSection'
import { AttachmentsSection } from './AttachmentsSection'
import { ActivityTimeline } from './ActivityTimeline'
import { SubtasksSection } from './SubtasksSection'
import { TimeEntriesSection } from '@/features/timers/components/TimeEntriesSection'
import { StartTimerButton } from '@/features/timers/components/TimerWidget'

interface Props {
  taskId: string | null
  onOpenChange: (open: boolean) => void
  canEdit: boolean
  canDelete: boolean
}

export function TaskDetailDrawer({ taskId, onOpenChange, canEdit, canDelete }: Props) {
  const qc = useQueryClient()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const { data: task, isLoading, isError } = useQuery({
    queryKey: ['task', taskId],
    queryFn: () => tasksApi.getById(taskId!),
    enabled: !!taskId,
  })

  const deleteMutation = useMutation({
    mutationFn: () => tasksApi.remove(taskId!),
    onSuccess: () => {
      toast.success('وظیفه حذف شد')
      qc.invalidateQueries({ queryKey: ['tasks'] })
      setDeleteOpen(false)
      onOpenChange(false)
    },
    onError: () => toast.error('خطا در حذف وظیفه'),
  })

  const open = !!taskId

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="left" className="w-full sm:max-w-xl overflow-y-auto glass border-white/10 p-0">
          {isLoading && (
            <div className="flex items-center justify-center py-20 text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin ml-2" />
              در حال بارگذاری...
            </div>
          )}

          {isError && (
            <div className="p-6 text-center text-rose-300 text-sm">خطا در دریافت وظیفه</div>
          )}

          {task && (
            <>
              <SheetHeader className="p-6 pb-4 pr-14 border-b border-white/5">
                <div className="flex items-start justify-between gap-2">
                  <SheetTitle className="text-xl leading-snug">{task.title}</SheetTitle>
                  <div className="flex gap-1 shrink-0">
                    {canEdit && (
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditOpen(true)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                    )}
                    {canDelete && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-rose-400"
                        onClick={() => setDeleteOpen(true)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap pt-2">
                  <TaskStatusBadge status={task.status} />
                  <TaskPriorityBadge priority={task.priority} />
                  {task.labels.map((l, i) => (
                    <span
                      key={i}
                      className="text-[10px] px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: `${l.color ?? '#64748b'}22`,
                        color: l.color ?? '#94a3b8',
                        border: `1px solid ${l.color ?? '#64748b'}55`,
                      }}
                    >
                      {l.name}
                    </span>
                  ))}
                </div>
              </SheetHeader>

              <div className="p-6 space-y-4">
                {task.description && (
                  <p className="text-sm whitespace-pre-wrap text-muted-foreground">{task.description}</p>
                )}

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    شروع: {task.startDate ? jalaliDate(task.startDate) : '—'}
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Flag className="h-3 w-3" />
                    پایان: {task.dueDate ? jalaliDate(task.dueDate) : '—'}
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    تخمین: {task.estimatedMinutes ?? '—'} دقیقه
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <User className="h-3 w-3" />
                    {task.assignees.length > 0 ? task.assignees.map((a) => a.fullName).join('، ') : 'بدون مسئول'}
                  </div>
                </div>

                {canEdit && (
                  <div className="flex items-center gap-2">
                    <StartTimerButton taskId={task.id} />
                  </div>
                )}

                <Separator className="bg-white/5" />

                <Tabs defaultValue="checklist">
                  <TabsList className="w-full h-auto p-1 bg-white/5 rounded-xl flex flex-wrap gap-1">
                    <TabsTrigger
                      value="checklist"
                      className="flex-1 min-w-[80px] gap-1.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:border data-[state=active]:border-primary/30 rounded-lg px-2 py-2 text-xs"
                    >
                      <ListChecks className="h-3.5 w-3.5" />
                      چک‌لیست
                    </TabsTrigger>
                    <TabsTrigger
                      value="comments"
                      className="flex-1 min-w-[80px] gap-1.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:border data-[state=active]:border-primary/30 rounded-lg px-2 py-2 text-xs"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      کامنت‌ها
                    </TabsTrigger>
                    <TabsTrigger
                      value="subtasks"
                      className="flex-1 min-w-[80px] gap-1.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:border data-[state=active]:border-primary/30 rounded-lg px-2 py-2 text-xs"
                    >
                      <GitBranch className="h-3.5 w-3.5" />
                      زیروظایف
                    </TabsTrigger>
                    <TabsTrigger
                      value="attachments"
                      className="flex-1 min-w-[80px] gap-1.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:border data-[state=active]:border-primary/30 rounded-lg px-2 py-2 text-xs"
                    >
                      <Paperclip className="h-3.5 w-3.5" />
                      پیوست‌ها
                    </TabsTrigger>
                    <TabsTrigger
                      value="time"
                      className="flex-1 min-w-[80px] gap-1.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:border data-[state=active]:border-primary/30 rounded-lg px-2 py-2 text-xs"
                    >
                      <Timer className="h-3.5 w-3.5" />
                      زمان‌ها
                    </TabsTrigger>
                    <TabsTrigger
                      value="activity"
                      className="flex-1 min-w-[80px] gap-1.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:border data-[state=active]:border-primary/30 rounded-lg px-2 py-2 text-xs"
                    >
                      <Activity className="h-3.5 w-3.5" />
                      فعالیت‌ها
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="checklist" className="mt-4">
                    <ChecklistSection taskId={task.id} canEdit={canEdit} />
                  </TabsContent>

                  <TabsContent value="comments" className="mt-4">
                    <CommentsSection taskId={task.id} projectId={task.projectId} canEdit={canEdit} />
                  </TabsContent>

                  <TabsContent value="subtasks" className="mt-4">
                    <SubtasksSection taskId={task.id} />
                  </TabsContent>

                  <TabsContent value="attachments" className="mt-4">
                    <AttachmentsSection taskId={task.id} canEdit={canEdit} />
                  </TabsContent>

                  <TabsContent value="time" className="mt-4">
                    <TimeEntriesSection taskId={task.id} canEdit={canEdit} />
                  </TabsContent>

                  <TabsContent value="activity" className="mt-4">
                    <ActivityTimeline taskId={task.id} />
                  </TabsContent>
                </Tabs>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <TaskFormModal
        open={editOpen}
        onOpenChange={setEditOpen}
        task={task ?? null}
        projectId={task?.projectId}
      />

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="glass border-white/10">
          <DialogHeader>
            <DialogTitle>حذف وظیفه</DialogTitle>
            <DialogDescription>آیا از حذف این وظیفه مطمئن هستید؟</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteOpen(false)} disabled={deleteMutation.isPending}>
              انصراف
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'در حال حذف...' : 'حذف'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}




