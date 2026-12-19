const data = [
  { label: 'شنبه', value: 62 },
  { label: 'یکشنبه', value: 78 },
  { label: 'دوشنبه', value: 45 },
  { label: 'سه‌شنبه', value: 90 },
  { label: 'چهارشنبه', value: 70 },
  { label: 'پنجشنبه', value: 84 },
  { label: 'جمعه', value: 30 },
]

export default function ActivityChart() {
  const max = Math.max(...data.map((d) => d.value))
  return (
    <div className="glass rounded-3xl p-6 h-full">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-bold text-foreground">فعالیت هفتگی</h3>
        <span className="text-xs text-muted-foreground">۷ روز گذشته</span>
      </div>
      <div className="flex items-end justify-between gap-2 h-48">
        {data.map((d) => (
          <div key={d.label} className="flex flex-col items-center gap-2 flex-1 group">
            <div className="relative w-full flex-1 flex items-end">
              <div
                className="w-full rounded-t-xl bg-gradient-to-t from-blue-600 to-blue-400 group-hover:from-blue-500 group-hover:to-blue-300 transition-all shadow-lg shadow-blue-500/20"
                style={{ height: `${(d.value / max) * 100}%` }}
              />
            </div>
            <span className="text-[10px] text-muted-foreground">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
