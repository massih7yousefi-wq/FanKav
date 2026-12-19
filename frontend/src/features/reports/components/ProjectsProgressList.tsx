import { Link } from 'react-router-dom'
import { Progress } from '@/components/ui/progress'
import type { OverallReportProjectDto } from '../types'

export function ProjectsProgressList({ projects }: { projects: OverallReportProjectDto[] }) {
  if (projects.length === 0) {
    return <p className="text-sm text-muted-foreground py-6 text-center">پروژه‌ای موجود نیست</p>
  }

  return (
    <div className="space-y-3">
      {projects.map((p) => (
        <Link
          key={p.projectId}
          to={`/projects/${p.projectId}`}
          className="block p-3 rounded-xl hover:bg-white/5 transition"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-medium truncate">{p.projectName}</span>
            <span className="text-xs text-muted-foreground shrink-0 mr-2">
              {p.doneTasks}/{p.totalTasks}
            </span>
          </div>
          <Progress value={p.completionPercent} className="h-1.5" />
        </Link>
      ))}
    </div>
  )
}
