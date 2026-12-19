import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Sparkles } from 'lucide-react'

export default function HeroSection() {
  return (
    <section className="relative py-24 lg:py-32 overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/4 right-1/4 size-96 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 size-96 rounded-full bg-violet-500/15 blur-3xl" />
      </div>

      <div className="container mx-auto max-w-5xl px-6 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm text-muted-foreground mb-6">
          <Sparkles className="size-4 text-blue-400" />
          <span>سیستم مدیریت نسل جدید</span>
        </div>

        <h1 className="text-4xl lg:text-6xl font-extrabold leading-tight mb-6">
          <span className="bg-gradient-to-l from-blue-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
            فنکاوی
          </span>
          <br />
          <span className="text-foreground">مدیریت هوشمند، ساده و سریع</span>
        </h1>

        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
          همه ابزارهایی که تیم داخلی برای مدیریت کاربران، پروژه‌ها و گزارش‌ها نیاز دارد، در یک پنل شیشه‌ای با طراحی iOS.
        </p>

        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link to="/dashboard">
            <Button size="lg" className="rounded-full bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 shadow-2xl shadow-blue-500/40 gap-2 h-12 px-8 text-base">
              <span>شروع کنید</span>
              <ArrowLeft className="size-4" />
            </Button>
          </Link>
          <Button size="lg" variant="outline" className="rounded-full h-12 px-8 border-white/20 hover:bg-white/5 text-base">
            مشاهده ویژگی‌ها
          </Button>
        </div>
      </div>
    </section>
  )
}





