import { CheckCircle2, UserPlus, FileText, Settings } from 'lucide-react'

const items = [
  { icon: UserPlus, text: 'کاربر جدید «سارا محمدی» اضافه شد', time: '۲ دقیقه پیش', color: 'bg-blue-500/20 text-blue-300' },
  { icon: CheckCircle2, text: 'وظیفه «طراحی صفحه ورود» تکمیل شد', time: '۱ ساعت پیش', color: 'bg-emerald-500/20 text-emerald-300' },
  { icon: FileText, text: 'گزارش ماهانه تولید شد', time: '۳ ساعت پیش', color: 'bg-violet-500/20 text-violet-300' },
  { icon: Settings, text: 'تنظیمات سیستم به‌روزرسانی شد', time: 'دیروز', color: 'bg-amber-500/20 text-amber-300' },
]

export default function RecentActivity() {
  return (
    <div className="glass rounded-3xl p-6 h-full">
      <h3 className="font-bold text-foreground mb-4">فعالیت‌های اخیر</h3>
      <ul className="space-y-3">
        {items.map((item, i) => {
          const Icon = item.icon
          return (
            <li key={i} className="flex items-start gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors">
              <div className={`size-9 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}>
                <Icon className="size-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground leading-relaxed">{item.text}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{item.time}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
