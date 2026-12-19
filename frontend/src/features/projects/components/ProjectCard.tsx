import { Link } from 'react-router-dom'
import { FolderKanban, Users, ListChecks, Lock, MoreVertical, Pencil, Trash2 } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { jalaliDate } from '@/lib/date'
import type { ProjectDto } from '../types'

interface Props {
  project: ProjectDto
  onEdit: (p: ProjectDto) => void
  onDelete: (p: ProjectDto) => void
}

export function ProjectCard({ project, onEdit, onDelete }: Props) {
  const color = project.color || '#3b82f6'

  return (
    <div className="glass rounded-2xl border border-white/10 p-5 hover:border-white/20 transition group relative">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${color}22`, border: `1px solid ${color}55` }}
          >
            <FolderKanban className="h-5 w-5" style={{ color }} />
          </span>
          <div className="min-w-0">
            <Link to={`/projects/${project.id}`} className="font-medium truncate hover:text-primary transition block">
              {project.name}
            </Link>
            <p className="text-xs text-muted-foreground truncate">{project.categoryName}</p>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" />}>
            <MoreVertical className="h-4 w-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(project)}>
              <Pencil className="h-4 w-4 ml-2" />
              ویرایش
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDelete(project)} className="text-rose-400 focus:text-rose-400">
              <Trash2 className="h-4 w-4 ml-2" />
              حذف
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {project.description && (
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{project.description}</p>
      )}

      {project.isPrivate && (
        <div className="flex items-center gap-1 text-xs text-amber-300 mb-3">
          <Lock className="h-3 w-3" />
          خصوصی
        </div>
      )}

      <div className="flex items-center gap-4 text-xs text-muted-foreground pt-3 border-t border-white/5">
        <span className="flex items-center gap-1">
          <Users className="h-3 w-3" />
          {project.memberCount}
        </span>
        <span className="flex items-center gap-1">
          <ListChecks className="h-3 w-3" />
          {project.taskCount}
        </span>
        {project.dueDate && (
          <span className="mr-auto text-[11px]">تا {jalaliDate(project.dueDate)}</span>
        )}
      </div>
    </div>
  )
}
