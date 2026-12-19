import { Link, Outlet } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { FanKavLogo } from '@/shared/components/FanKavLogo'

export default function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 glass border-b border-white/10">
        <div className="container mx-auto max-w-7xl px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="size-9 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/40 group-hover:scale-105 transition-transform">
              <FanKavLogo size={32} />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-bold text-lg text-foreground">فنکاوی</span>
              <span className="text-[10px] text-muted-foreground tracking-widest">پایدار پیشرو</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">ویژگی‌ها</a>
            <a href="#stats" className="hover:text-foreground transition-colors">آمار</a>
            <a href="#contact" className="hover:text-foreground transition-colors">تماس</a>
          </nav>

          <Link to="/dashboard">
            <Button className="rounded-full bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 shadow-lg shadow-blue-500/30 gap-2">
              <span>ورود به داشبورد</span>
              <ArrowLeft className="size-4" />
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-white/10 py-8 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} فنکاوی — ساخته‌شده با ❤️ برای تیم داخلی</p>
      </footer>
    </div>
  )
}

