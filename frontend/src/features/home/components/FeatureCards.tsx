import { Users, FolderKanban, BarChart3, Shield } from 'lucide-react'

const features = [
  { icon: Users, title: 'مدیریت کاربران', desc: 'افزودن، ویرایش و کنترل دسترسی کاربران با نقش‌های منعطف.', color: 'from-blue-400 to-blue-600' },
  { icon: FolderKanban, title: 'پروژه‌ها', desc: 'پیگیری پروژه‌ها، وظایف و زمان‌بندی‌ها به‌صورت متمرکز.', color: 'from-violet-400 to-violet-600' },
  { icon: BarChart3, title: 'گزارش‌ها', desc: 'داشبوردهای تحلیلی و گزارش‌های دقیق از عملکرد تیم.', color: 'from-emerald-400 to-emerald-600' },
  { icon: Shield, title: 'امنیت بالا', desc: 'احراز هویت JWT، کنترل دسترسی و لاگ‌های کامل فعالیت.', color: 'from-amber-400 to-amber-600' },
]

export default function FeatureCards() {
  return (
    <section id="features" className="py-20">
      <div className="container mx-auto max-w-6xl px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-3">ویژگی‌های کلیدی</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">هر چیزی که برای مدیریت داخلی شرکت لازم دارید، در یک پلتفرم یکپارچه.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f) => {
            const Icon = f.icon
            return (
              <div key={f.title} className="glass rounded-3xl p-6 hover:scale-[1.03] transition-transform duration-300 group">
                <div className={`size-12 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform`}>
                  <Icon className="size-6 text-white" />
                </div>
                <h3 className="font-bold text-foreground mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
