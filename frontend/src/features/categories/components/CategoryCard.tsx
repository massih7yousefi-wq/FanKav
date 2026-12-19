import { MoreVertical, Pencil, Trash2, FolderKanban } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import type { CategoryDto } from '../types'

interface Props {
  category: CategoryDto
  onEdit: (c: CategoryDto) => void
  onDelete: (c: CategoryDto) => void
}

export function CategoryCard({ category, onEdit, onDelete }: Props) {
  const color = category.color || '#3b82f6'

  return (
    <div className="glass rounded-2xl border border-white/10 p-5 hover:border-white/20 transition group">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${color}22`, border: `1px solid ${color}55` }}
          >
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} />
          </span>
          <div className="min-w-0">
            <h3 className="font-medium truncate">{category.name}</h3>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <FolderKanban className="h-3 w-3" />
              {category.projectCount} پروژه
            </p>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="h-8 w-8" />}>
            <MoreVertical className="h-4 w-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(category)}>
              <Pencil className="h-4 w-4 ml-2" />
              ویرایش
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDelete(category)}
              className="text-rose-400 focus:text-rose-400"
            >
              <Trash2 className="h-4 w-4 ml-2" />
              حذف
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {category.description && (
        <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{category.description}</p>
      )}
    </div>
  )
}
