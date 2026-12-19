import { useAuth } from '@/features/auth/context/AuthContext'
import { authApi } from '@/features/auth/api/authApi'
import { profileApi } from '../api/profileApi'
import UserAvatar from '@/features/users/components/UserAvatar'
import ChangePasswordForm from '../components/ChangePasswordForm'
import PersonalInfoForm from '../components/PersonalInfoForm'

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()

  if (!user) return null

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">پروفایل من</h1>
        <p className="text-muted-foreground mt-1">مدیریت اطلاعات شخصی و امنیت حساب</p>
      </div>

      <div className="glass rounded-3xl p-6 flex flex-col sm:flex-row items-center gap-6">
        <UserAvatar
          fullName={user.fullName}
          avatarUrl={user.avatarUrl}
          canEdit
          onUpload={async (file) => {
            await profileApi.uploadMyAvatar(file)
            await refreshUser()
          }}
          onDelete={async () => {
            await profileApi.deleteMyAvatar()
            await refreshUser()
          }}
        />
        <div className="text-center sm:text-right flex-1">
          <h2 className="text-xl font-bold text-foreground">{user.fullName}</h2>
          <p className="text-sm text-muted-foreground" dir="ltr">{user.email}</p>
          {user.phoneNumber && (
            <p className="text-sm text-muted-foreground" dir="ltr">{user.phoneNumber}</p>
          )}
          <span className="inline-block mt-2 text-xs px-3 py-1 rounded-full bg-blue-500/15 text-blue-300">
            {user.roles[0] === 'Admin' ? 'مدیر سیستم' : 'همکار'}
          </span>
        </div>
      </div>

      <PersonalInfoForm
        user={user}
        onSubmit={async (data) => {
          await profileApi.updateProfile(data)
          await refreshUser()
        }}
      />

      <ChangePasswordForm onSubmit={async (current, next) => {
        await authApi.changePassword(current, next)
      }} />
    </div>
  )
}
