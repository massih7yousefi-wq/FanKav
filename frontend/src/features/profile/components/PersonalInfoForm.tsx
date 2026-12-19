import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { User, Mail, Phone } from 'lucide-react'
import type { UserInfo } from '@/features/auth/types'

interface Props {
  user: UserInfo & { phoneNumber?: string | null }
  onSubmit: (data: { firstName: string; lastName: string; email: string; phoneNumber?: string | null }) => Promise<void>
}

export default function PersonalInfoForm({ user, onSubmit }: Props) {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    const [first, ...rest] = user.fullName.split(' ')
    setFirstName(first ?? '')
    setLastName(rest.join(' '))
    setEmail(user.email)
    setPhone(user.phoneNumber ?? '')
  }, [user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null); setSuccess(false); setLoading(true)
    try {
      await onSubmit({ firstName, lastName, email, phoneNumber: phone || null })
      setSuccess(true)
    } catch (err: any) {
      const msg = err?.response?.data?.errors?.[0]
        ?? err?.response?.data?.message
        ?? 'ذخیره اطلاعات ناموفق بود'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="glass rounded-3xl p-6 space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <User className="size-5 text-blue-400" />
        <h3 className="font-bold text-foreground">اطلاعات شخصی</h3>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-sm px-4 py-2">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-sm px-4 py-2">
          اطلاعات با موفقیت ذخیره شد
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-sm font-medium text-foreground">نام</label>
          <input required value={firstName} onChange={(e) => setFirstName(e.target.value)}
            className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/40" />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-foreground">نام خانوادگی</label>
          <input required value={lastName} onChange={(e) => setLastName(e.target.value)}
            className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/40" />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-foreground">ایمیل</label>
        <div className="relative">
          <Mail className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full h-10 pr-10 pl-3 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/40" dir="ltr" />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-foreground">شماره تلفن</label>
        <div className="relative">
          <Phone className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
            placeholder="09xxxxxxxxx"
            className="w-full h-10 pr-10 pl-3 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/40" dir="ltr" />
        </div>
      </div>

      <Button type="submit" disabled={loading} className="rounded-xl">
        {loading ? 'در حال ذخیره…' : 'ذخیره اطلاعات'}
      </Button>
    </form>
  )
}
