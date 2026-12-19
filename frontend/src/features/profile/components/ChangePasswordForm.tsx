import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Lock } from 'lucide-react'

interface Props {
  onSubmit: (currentPassword: string, newPassword: string) => Promise<void>
}

export default function ChangePasswordForm({ onSubmit }: Props) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    if (next !== confirm) {
      setError('رمز جدید و تکرار آن یکسان نیستند')
      return
    }

    setLoading(true)
    try {
      await onSubmit(current, next)
      setSuccess(true)
      setCurrent(''); setNext(''); setConfirm('')
    } catch (err: any) {
      const msg = err?.response?.data?.errors?.[0]
        ?? err?.response?.data?.message
        ?? 'تغییر رمز ناموفق بود'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="glass rounded-3xl p-6 space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Lock className="size-5 text-blue-400" />
        <h3 className="font-bold text-foreground">تغییر رمز عبور</h3>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-sm px-4 py-2">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-sm px-4 py-2">
          رمز عبور با موفقیت تغییر کرد. لطفاً دوباره وارد شوید.
        </div>
      )}

      <div className="space-y-1">
        <label className="text-sm font-medium text-foreground">رمز فعلی</label>
        <input
          type="password"
          required
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/40"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-sm font-medium text-foreground">رمز جدید</label>
          <input
            type="password"
            required
            minLength={8}
            value={next}
            onChange={(e) => setNext(e.target.value)}
            className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/40"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-foreground">تکرار رمز جدید</label>
          <input
            type="password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/40"
          />
        </div>
      </div>

      <Button type="submit" disabled={loading} className="rounded-xl">
        {loading ? 'در حال تغییر…' : 'تغییر رمز'}
      </Button>
    </form>
  )
}
