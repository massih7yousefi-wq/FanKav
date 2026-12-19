import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Loader2, FolderKanban, Lock, Calendar, Users, ListChecks, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { jalaliDate } from '@/lib/date'
import { projectsApi } from '../api/projectsApi'
import { useProjectRole } from '../hooks/useProjectRole'
import { MembersList } from '../components/MembersList'
import { ProjectTasksPage } from '@/features/tasks/pages/ProjectTasksPage'
import { BoardPage } from '@/features/boards/pages/BoardPage'
import { ProjectReportsPage } from '@/features/reports/pages/ProjectReportsPage'
import { ProjectSettingsPage } from '@/features/project-settings/pages/ProjectSettingsPage'
import { GanttPage } from '@/features/gantt/pages/GanttPage'

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: project, isLoading, isError } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectsApi.getById(id!),
    enabled: !!id,
  })

  const { members, canManage, canView } = useProjectRole(id)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin ml-2" />
        در حال بارگذاری...
      </div>
    )
  }

  if (isError || !project) {
    return (
      <div className="glass rounded-2xl border border-rose-500/30 p-6 text-center text-rose-300">
        پروژه پیدا نشد یا دسترسی ندارید
      </div>
    )
  }

  if (!canView) {
    return (
      <div className="glass rounded-2xl border border-amber-500/30 p-6 text-center text-amber-300">
        شما عضو این پروژه نیستید
      </div>
    )
  }

  const color = project.color || '#3b82f6'

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={() => navigate('/projects')} className="gap-1">
          <ArrowRight className="h-4 w-4" />
          بازگشت به پروژه‌ها
        </Button>
      </div>

      <div className="glass rounded-2xl border border-white/10 p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex items-start gap-4 min-w-0">
            <span
              className="h-14 w-14 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${color}22`, border: `1px solid ${color}55` }}
            >
              <FolderKanban className="h-7 w-7" style={{ color }} />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-semibold truncate">{project.name}</h1>
                {project.isPrivate && (
                  <Badge variant="outline" className="gap-1 text-amber-300 border-amber-500/40">
                    <Lock className="h-3 w-3" />
                    خصوصی
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {project.categoryName} · ساخته‌شده توسط {project.createdByName}
              </p>
              {project.description && (
                <p className="text-sm text-muted-foreground mt-3">{project.description}</p>
              )}
            </div>
          </div>

          {canManage && (
            <Button variant="outline" className="gap-2">
              <Pencil className="h-4 w-4" />
              تنظیمات پروژه
            </Button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/5">
          <div>
            <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
              <Users className="h-3 w-3" /> اعضا
            </p>
            <p className="font-medium">{project.memberCount}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
              <ListChecks className="h-3 w-3" /> وظایف
            </p>
            <p className="font-medium">{project.taskCount}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
              <Calendar className="h-3 w-3" /> شروع
            </p>
            <p className="font-medium text-sm">{project.startDate ? jalaliDate(project.startDate) : '—'}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
              <Calendar className="h-3 w-3" /> پایان
            </p>
            <p className="font-medium text-sm">{project.dueDate ? jalaliDate(project.dueDate) : '—'}</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="tasks">
        <TabsList>
          <TabsTrigger value="tasks">وظایف</TabsTrigger>
          <TabsTrigger value="board">برد</TabsTrigger>
          <TabsTrigger value="gantt">گانت</TabsTrigger>
          <TabsTrigger value="reports">گزارش‌ها</TabsTrigger>
          <TabsTrigger value="members">اعضا</TabsTrigger>
          <TabsTrigger value="settings">تنظیمات</TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="mt-4">
          <ProjectTasksPage projectId={project.id} />
        </TabsContent>

        <TabsContent value="board" className="mt-4">
          <BoardPage projectId={project.id} />
        </TabsContent>

        <TabsContent value="gantt" className="mt-4">
          <GanttPage projectId={project.id} />
        </TabsContent>

        <TabsContent value="reports" className="mt-4">
          <ProjectReportsPage projectId={project.id} />
        </TabsContent>

        <TabsContent value="members" className="mt-4">
          <MembersList projectId={project.id} members={members} canManage={canManage} />
        </TabsContent>

        <TabsContent value="settings" className="mt-4">
          <ProjectSettingsPage projectId={project.id} canManage={canManage} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
