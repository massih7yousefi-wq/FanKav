import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { TASK_STATUS_META, type TaskStatus } from '@/lib/enums'

interface Props {
  data: { status: TaskStatus; count: number }[]
}

const COLOR_HEX: Record<TaskStatus, string> = {
  0: '#71717a',
  1: '#38bdf8',
  2: '#3b82f6',
  3: '#8b5cf6',
  4: '#f59e0b',
  5: '#10b981',
  6: '#f43f5e',
}

export function StatusPieChart({ data }: Props) {
  const chartData = data
    .filter((d) => d.count > 0)
    .map((d) => ({ name: TASK_STATUS_META[d.status].label, value: d.count, status: d.status }))

  if (chartData.length === 0) {
    return <p className="text-sm text-muted-foreground py-12 text-center">داده‌ای برای نمایش نیست</p>
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={chartData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={50}
          outerRadius={90}
          paddingAngle={2}
        >
          {chartData.map((entry) => (
            <Cell key={entry.status} fill={COLOR_HEX[entry.status]} stroke="rgba(0,0,0,0.2)" />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgba(20,20,30,0.95)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 8,
            direction: 'rtl',
            fontFamily: 'inherit',
          }}
          labelStyle={{ color: '#fff' }}
        />
        <Legend
          wrapperStyle={{ fontSize: 11, direction: 'rtl' }}
          iconType="circle"
          iconSize={8}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
