import type { LucideIcon } from 'lucide-react'
import { cn } from 'cn'

interface Props {
  label: string
  value: number | string
  icon: LucideIcon
  accent?: 'blue' | 'emerald' | 'amber' | 'rose' | 'violet'
}

const accentMap = {
  blue: 'from-blue-500/20 to-blue-500/5 text-blue-300 border-blue-500/30',
  emerald: 'from-emerald-500/20 to-emerald-500/5 text-emerald-300 border-emerald-500/30',
  amber: 'from-amber-500/20 to-amber-500/5 text-amber-300 border-amber-500/30',
  rose: 'from-rose-500/20 to-rose-500/5 text-rose-300 border-rose-500/30',
  violet: 'from-violet-500/20 to-violet-500/5 text-violet-300 border-violet-500/30',
}

export function OverallStatCard({ label, value, icon: Icon, accent = 'blue' }: Props) {
  return (
    <div className={cn('glass rounded-2xl border p-5 bg-gradient-to-br', accentMap[accent])}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs opacity-80">{label}</span>
        <Icon className="h-4 w-4 opacity-80" />
      </div>
      <p className="text-3xl font-semibold text-foreground">{value}</p>
    </div>
  )
}
