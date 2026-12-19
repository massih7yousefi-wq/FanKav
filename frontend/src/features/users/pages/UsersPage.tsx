import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Search, UserPlus, Pencil, Trash2, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { usersApi } from '../api/usersApi'
import UserFormModal from '../components/UserFormModal'
import UserAvatar from '../components/UserAvatar'
import type { UserListItem } from '../types'
import type { Role } from '@/features/auth/types'

export default function UsersPage() {
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<UserListItem | null>(null)
  const [deleting, setDeleting] = useState<UserListItem | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const { data: users = [], isLoading, refetch } = useQuery({
    queryKey: ['users', search],
    queryFn: () => usersApi.list(search),
  })

  const openCreate = () => { setEditing(null); setModalOpen(true) }
  const openEdit = (u: UserListItem) => { setEditing(u); setModalOpen(true) }

  const handleSubmit = async (data: {
    email: string; password: string; firstName: string; lastName: string; role: Role;
    phoneNumber?: string | null; newPassword?: string
  }) => {
    if (editing) {
      await usersApi.update(editing.id, {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phoneNumber: data.phoneNumber,
        role: data.role,
        newPassword: data.newPassword,
      })
    } else {
      await usersApi.create({
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role,
        phoneNumber: data.phoneNumber,
      })
    }
    await refetch()
  }

  const handleDelete = async () => {
    if (!deleting) return
    setActionError(null)
    try {
      await usersApi.remove(deleting.id)
      setDeleting(null)
      await refetch()
    } catch (err: any) {
      setActionError(err?.response?.data?.message ?? 'حذف ناموفق بود')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">مدیریت کاربران</h1>
          <p className="text-muted-foreground mt-1">افزودن، ویرایش و حذف کاربران سیستم</p>
        </div>
        <Button onClick={openCreate} className="rounded-full gap-2 bg-gradient-to-br from-blue-500 to-blue-600">
          <UserPlus className="size-4" />
          کاربر جدید
        </Button>
      </div>

      <div className="glass rounded-3xl p-5">
        <div className="relative max-w-md mb-4">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو بر اساس نام، ایمیل یا تلفن…"
            className="w-full h-10 pr-10 pl-4 rounded-full bg-white/5 border border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/40"
          />
        </div>

        {actionError && (
          <div className="mb-3 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-sm px-4 py-2">
            {actionError}
          </div>
        )}

        {isLoading ? (
          <p className="text-center text-muted-foreground py-12">در حال بارگذاری…</p>
        ) : users.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">کاربری یافت نشد</p>
        ) : (
          <div className="space-y-2">
            {users.map((u) => (
              <div key={u.id} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-white/5 transition-colors">
                <UserAvatar
                  fullName={u.fullName}
                  avatarUrl={u.avatarUrl}
                  canEdit
                  onUpload={async (file) => {
                    await usersApi.uploadAvatar(u.id, file)
                    await refetch()
                  }}
                  onDelete={async () => {
                    await usersApi.deleteAvatar(u.id)
                    await refetch()
                  }}
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate">{u.fullName}</p>
                  <p className="text-xs text-muted-foreground truncate" dir="ltr">{u.email}</p>
                  {u.phoneNumber && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5" dir="ltr">
                      <Phone className="size-3" />
                      {u.phoneNumber}
                    </p>
                  )}
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 whitespace-nowrap">
                  {u.roles[0] === 'Admin' ? 'مدیر' : 'همکار'}
                </span>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(u)} className="rounded-full">
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    variant="ghost" size="icon"
                    onClick={() => { setActionError(null); setDeleting(u) }}
                    className="rounded-full text-rose-400 hover:text-rose-300"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <UserFormModal
        open={modalOpen}
        user={editing}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      />

      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setDeleting(null)}>
          <div onClick={(e) => e.stopPropagation()} className="glass rounded-3xl p-6 w-full max-w-sm space-y-4">
            <h3 className="text-lg font-bold text-foreground">حذف کاربر</h3>
            <p className="text-sm text-muted-foreground">
              آیا از حذف <span className="text-foreground font-medium">{deleting.fullName}</span> مطمئن هستید؟
            </p>
            <div className="flex gap-3">
              <Button onClick={handleDelete} className="flex-1 rounded-xl bg-rose-500 hover:bg-rose-400">حذف</Button>
              <Button variant="outline" onClick={() => setDeleting(null)} className="rounded-xl">انصراف</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
