const stats = [
  { value: '۱٬۲۴۸', label: 'کاربر فعال' },
  { value: '۲۳', label: 'پروژه در جریان' },
  { value: '۹۹.۹٪', label: 'آپتایم' },
  { value: '۲۴/۷', label: 'پشتیبانی' },
]

export default function StatsBar() {
  return (
    <section id="stats" className="py-12">
      <div className="container mx-auto max-w-5xl px-6">
        <div className="glass rounded-3xl p-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-3xl font-extrabold bg-gradient-to-l from-blue-300 to-violet-400 bg-clip-text text-transparent mb-1">{s.value}</div>
              <div className="text-sm text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
