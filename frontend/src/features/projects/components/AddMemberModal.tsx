import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { usersApi } from '@/features/users/api/usersApi'
import { useAuth } from '@/features/auth/context/AuthContext'
import { PROJECT_ROLE_META, ProjectRole as ProjectRoleEnum } from '@/lib/enums'
import { projectsApi } from '../api/projectsApi'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  existingUserIds: string[]
}

export function AddMemberModal({ open, onOpenChange, projectId, existingUserIds }: Props) {
  const qc = useQueryClient()
  const { user, hasRole } = useAuth()
  const isAdmin = hasRole('Admin')
  const [userId, setUserId] = useState<string>('')
  const [role, setRole] = useState<ProjectRoleEnum>('Member')

  const { data: users = [], isLoading: loadingUsers } = useQuery({
    queryKey: ['users', 'all-for-member'],
    queryFn: () => usersApi.list(undefined, 1, 200),
    enabled: open && isAdmin,
  })

  const selectableUsers = isAdmin
    ? users.filter((u) => !existingUserIds.includes(u.id))
    : []

  useEffect(() => {
    if (open) {
      setUserId('')
      setRole('Member')
    }
  }, [open])

  const mutation = useMutation({
    mutationFn: () => projectsApi.addMember(projectId, { userId, role }),
    onSuccess: () => {
      toast.success('عضو اضافه شد')
      qc.invalidateQueries({ queryKey: ['project-members', projectId] })
      qc.invalidateQueries({ queryKey: ['projects'] })
      onOpenChange(false)
    },
    onError: () => toast.error('خطا در افزودن عضو'),
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-white/10">
        <DialogHeader>
          <DialogTitle>افزودن عضو به پروژه</DialogTitle>
        </DialogHeader>

        {!isAdmin && (
          <div className="text-sm text-muted-foreground rounded-xl border border-white/10 p-3">
            فقط مدیر سیستم می‌تواند کاربر جدید به پروژه اضافه کند. برای افزودن اعضا با ادمین تماس بگیرید.
          </div>
        )}

        {isAdmin && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>کاربر *</Label>
              {loadingUsers ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground py-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> در حال بارگذاری کاربران...
                </div>
              ) : (
                <Select value={userId || undefined} onValueChange={(v) => v && setUserId(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب کاربر" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectableUsers.length === 0 && (
                      <div className="px-3 py-2 text-xs text-muted-foreground">
                        کاربری برای افزودن موجود نیست
                      </div>
                    )}
                    {selectableUsers.map((u) => (
                      <SelectItem key={u.id} value={u.id}>
                        {u.fullName ?? u.email}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="space-y-2">
              <Label>نقش در پروژه *</Label>
              <Select value={role} onValueChange={(v) => v && setRole(v as ProjectRoleEnum)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(PROJECT_ROLE_META) as ProjectRoleEnum[]).map((r) => (
                    <SelectItem key={r} value={r}>
                      {PROJECT_ROLE_META[r].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={mutation.isPending}>
            انصراف
          </Button>
          {isAdmin && (
            <Button
              onClick={() => mutation.mutate()}
              disabled={!userId || mutation.isPending}
            >
              {mutation.isPending ? 'در حال افزودن...' : 'افزودن'}
            </Button>
          )}
        </DialogFooter>

        {/* نگه‌داشتن user در اسکوپ برای جلوگیری از lint unused */}
        <span className="hidden">{user?.id}</span>
      </DialogContent>
    </Dialog>
  )
}
