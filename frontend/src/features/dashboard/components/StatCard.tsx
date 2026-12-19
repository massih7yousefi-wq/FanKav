import { TrendingUp, TrendingDown, type LucideIcon } from 'lucide-react'
import { cn } from 'cn'

type Props = {
  title: string
  value: string
  change: string
  trend: 'up' | 'down'
  icon: LucideIcon
  color: string
}

export default function StatCard({ title, value, change, trend, icon: Icon, color }: Props) {
  return (
    <div className="glass rounded-3xl p-5 hover:scale-[1.02] transition-transform duration-300">
      <div className="flex items-start justify-between mb-4">
        <div className={cn('size-11 rounded-2xl flex items-center justify-center', color)}>
          <Icon className="size-5 text-white" />
        </div>
        <div className={cn(
          'flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full',
          trend === 'up' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'
        )}>
          {trend === 'up' ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
          {change}
        </div>
      </div>
      <div className="text-2xl font-bold text-foreground mb-1">{value}</div>
      <div className="text-sm text-muted-foreground">{title}</div>
    </div>
  )
}
