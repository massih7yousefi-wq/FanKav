import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell } from 'recharts'
import { TASK_PRIORITY_META, type TaskPriority } from '@/lib/enums'

interface Props {
  data: { priority: TaskPriority; count: number }[]
}

const COLOR_HEX: Record<TaskPriority, string> = {
  0: '#71717a',
  1: '#38bdf8',
  2: '#f59e0b',
  3: '#f43f5e',
}

export function PriorityBarChart({ data }: Props) {
  const chartData = data.map((d) => ({
    name: TASK_PRIORITY_META[d.priority].label,
    value: d.count,
    priority: d.priority,
  }))

  if (chartData.every((c) => c.value === 0)) {
    return <p className="text-sm text-muted-foreground py-12 text-center">داده‌ای برای نمایش نیست</p>
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={chartData} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
        <XAxis
          dataKey="name"
          stroke="rgba(255,255,255,0.4)"
          tick={{ fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          stroke="rgba(255,255,255,0.4)"
          tick={{ fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          allowDecimals={false}
        />
        <Tooltip
          cursor={{ fill: 'rgba(255,255,255,0.05)' }}
          contentStyle={{
            backgroundColor: 'rgba(20,20,30,0.95)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 8,
            direction: 'rtl',
            fontFamily: 'inherit',
          }}
        />
        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
          {chartData.map((entry) => (
            <Cell key={entry.priority} fill={COLOR_HEX[entry.priority]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
