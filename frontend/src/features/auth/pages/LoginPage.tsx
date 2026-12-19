import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Button } from '@/components/ui/button'
import { Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { FanKavLogo } from '@/shared/components/FanKavLogo'
import VideoBackground from '@/features/home/components/VideoBackground'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string })?.from ?? '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(email, password)
      navigate(from, { replace: true })
    } catch (err: any) {
      const msg = err?.response?.data?.message
        ?? err?.response?.data?.errors?.[0]
        ?? 'ورود ناموفق بود. لطفاً دوباره تلاش کنید.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <VideoBackground />
      <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
        {/* background glows */}
        <div className="absolute top-1/4 right-1/4 size-96 rounded-full bg-blue-500/20 blur-3xl -z-10" />
        <div className="absolute bottom-1/4 left-1/4 size-96 rounded-full bg-violet-500/15 blur-3xl -z-10" />

        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex mb-4">
              <FanKavLogo size={64} />
            </div>
            <h1 className="text-3xl font-extrabold text-foreground mb-1">فنکاوی</h1>
            <p className="text-sm text-muted-foreground">پایدار پیشرو</p>
          </div>

          <form onSubmit={handleSubmit} className="glass rounded-3xl p-8 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-foreground mb-1">ورود به سیستم</h2>
              <p className="text-sm text-muted-foreground">اطلاعات حساب خود را وارد کنید</p>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-sm px-4 py-3">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-foreground">ایمیل</label>
              <div className="relative">
                <Mail className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@fankav.local"
                  className="w-full h-11 pr-10 pl-4 rounded-xl bg-white/5 border border-white/10 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-400/40 transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-foreground">رمز عبور</label>
              <div className="relative">
                <Lock className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 pr-10 pl-11 rounded-xl bg-white/5 border border-white/10 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-400/40 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showPassword ? 'پنهان کردن رمز' : 'نمایش رمز'}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 shadow-lg shadow-blue-500/30 text-base"
            >
              {loading ? 'در حال ورود…' : 'ورود'}
            </Button>

            <p className="text-xs text-center text-muted-foreground pt-2">
              ادمین پیش‌فرض: <span className="text-foreground/80">admin@fankav.local</span>
            </p>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            <a href="/" className="hover:text-foreground transition-colors">بازگشت به صفحه اصلی</a>
          </p>
        </div>
      </div>
    </>
  )
}

