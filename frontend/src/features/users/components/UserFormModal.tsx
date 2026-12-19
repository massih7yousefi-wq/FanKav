import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Shield, User } from 'lucide-react'
import type { Role } from '@/features/auth/types'
import type { UserListItem } from '../types'

interface Props {
  open: boolean
  user: UserListItem | null
  onClose: () => void
  onSubmit: (data: {
    email: string
    password: string
    firstName: string
    lastName: string
    role: Role
    phoneNumber?: string | null
    newPassword?: string
  }) => Promise<void>
}

const ROLES: { value: Role; label: string; desc: string; icon: typeof Shield }[] = [
  { value: 'Admin', label: 'مدیر', desc: 'دسترسی کامل به همه بخش‌ها', icon: Shield },
  { value: 'Colleague', label: 'همکار', desc: 'دسترسی به داشبورد و پروفایل', icon: User },
]

export default function UserFormModal({ open, user, onClose, onSubmit }: Props) {
  const isEdit = !!user
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [role, setRole] = useState<Role>('Colleague')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      setEmail(user?.email ?? '')
      setFirstName(user?.fullName?.split(' ')[0] ?? '')
      setLastName(user?.fullName?.split(' ').slice(1).join(' ') ?? '')
      setPhone(user?.phoneNumber ?? '')
      setRole(user?.roles[0] ?? 'Colleague')
      setPassword('')
      setNewPassword('')
      setError(null)
    }
  }, [open, user])

  if (!open) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null); setLoading(true)
    try {
      await onSubmit({
        email, password, firstName, lastName, role,
        phoneNumber: phone || null,
        newPassword: newPassword || undefined,
      })
      onClose()
    } catch (err: any) {
      const msg = err?.response?.data?.message
        ?? err?.response?.data?.errors?.[0]
        ?? 'عملیات ناموفق بود'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="glass rounded-3xl p-6 w-full max-w-lg space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <h2 className="text-xl font-bold text-foreground">
          {isEdit ? 'ویرایش کاربر' : 'افزودن کاربر جدید'}
        </h2>

        {error && (
          <div className="rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-sm px-4 py-3">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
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
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/40" dir="ltr" />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-foreground">شماره تلفن</label>
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
            placeholder="09xxxxxxxxx"
            className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/40" dir="ltr" />
        </div>

        {!isEdit && (
          <div className="space-y-1">
            <label className="text-sm font-medium text-foreground">رمز عبور</label>
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/40" />
          </div>
        )}

        {isEdit && (
          <div className="space-y-1">
            <label className="text-sm font-medium text-foreground">رمز جدید (اختیاری)</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
              placeholder="خالی بگذارید تا تغییر نکند"
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/40" />
          </div>
        )}

        {/* نقش — استایل کارتی */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">نقش کاربر</label>
          <div className="grid grid-cols-2 gap-2">
            {ROLES.map((r) => {
              const Icon = r.icon
              const selected = role === r.value
              return (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRole(r.value)}
                  className={`relative text-right p-3 rounded-2xl border transition-all ${
                    selected
                      ? 'border-blue-400/60 bg-blue-500/15 shadow-lg shadow-blue-500/20'
                      : 'border-white/10 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`size-8 rounded-xl flex items-center justify-center ${
                      selected
                        ? 'bg-gradient-to-br from-blue-400 to-blue-600 text-white'
                        : 'bg-white/5 text-muted-foreground'
                    }`}>
                      <Icon className="size-4" />
                    </div>
                    <span className={`text-sm font-bold ${selected ? 'text-foreground' : 'text-muted-foreground'}`}>
                      {r.label}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-tight">{r.desc}</p>
                  {selected && (
                    <span className="absolute top-2 left-2 size-4 rounded-full bg-blue-500 flex items-center justify-center">
                      <span className="size-1.5 rounded-full bg-white" />
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={loading} className="flex-1 rounded-xl">
            {loading ? 'در حال ذخیره…' : 'ذخیره'}
          </Button>
          <Button type="button" variant="outline" onClick={onClose} className="rounded-xl">
            انصراف
          </Button>
        </div>
      </form>
    </div>
  )
}
