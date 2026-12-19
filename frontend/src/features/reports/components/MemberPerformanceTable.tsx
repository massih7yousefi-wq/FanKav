import { Progress } from '@/components/ui/progress'
import type { ProjectReportMemberPerformanceDto } from '../types'

export function MemberPerformanceTable({ members }: { members: ProjectReportMemberPerformanceDto[] }) {
  if (members.length === 0) {
    return <p className="text-sm text-muted-foreground py-6 text-center">عضوی برای نمایش نیست</p>
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-xs text-muted-foreground border-b border-white/5">
            <th className="text-right py-2 px-2 font-normal">عضو</th>
            <th className="text-center py-2 px-2 font-normal">تخصیص</th>
            <th className="text-center py-2 px-2 font-normal">تکمیل</th>
            <th className="text-right py-2 px-2 font-normal w-1/3">پیشرفت</th>
          </tr>
        </thead>
        <tbody>
          {members.map((m) => (
            <tr key={m.userId} className="border-b border-white/5 last:border-0">
              <td className="py-2.5 px-2">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-white/10 flex items-center justify-center overflow-hidden shrink-0 text-xs">
                    {m.avatarUrl ? (
                      <img src={m.avatarUrl} alt={m.fullName} className="h-full w-full object-cover" />
                    ) : (
                      m.fullName?.[0] ?? '?'
                    )}
                  </div>
                  <span className="truncate">{m.fullName}</span>
                </div>
              </td>
              <td className="text-center py-2.5 px-2 text-muted-foreground">{m.assignedTasks}</td>
              <td className="text-center py-2.5 px-2 text-muted-foreground">{m.completedTasks}</td>
              <td className="py-2.5 px-2">
                <div className="flex items-center gap-2">
                  <Progress value={m.completionPercent} className="h-1.5 flex-1" />
                  <span className="text-xs text-muted-foreground shrink-0 w-10 text-left" dir="ltr">
                    {m.completionPercent}%
                  </span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
