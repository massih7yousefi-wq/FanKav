import {
  LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, Legend, CartesianGrid,
} from 'recharts'
import { format } from 'date-fns-jalali'
import { faIR } from 'date-fns-jalali/locale'

interface Props {
  data: { date: string; completed: number; created: number }[]
}

export function CompletionTrendChart({ data }: Props) {
  if (data.length === 0) {
    return <p className="text-sm text-muted-foreground py-12 text-center">داده‌ای برای نمایش نیست</p>
  }

  const chartData = data.map((d) => {
    let label = d.date
    try {
      label = format(new Date(d.date), 'MM/dd', { locale: faIR })
    } catch {
      /* ignore */
    }
    return { label, completed: d.completed, created: d.created }
  })

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
        <XAxis
          dataKey="label"
          stroke="rgba(255,255,255,0.4)"
          tick={{ fontSize: 10 }}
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
          contentStyle={{
            backgroundColor: 'rgba(20,20,30,0.95)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 8,
            direction: 'rtl',
            fontFamily: 'inherit',
          }}
        />
        <Legend wrapperStyle={{ fontSize: 11, direction: 'rtl' }} iconType="line" />
        <Line
          type="monotone"
          dataKey="completed"
          name="انجام‌شده"
          stroke="#10b981"
          strokeWidth={2}
          dot={false}
        />
        <Line
          type="monotone"
          dataKey="created"
          name="ایجادشده"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
