import { useState } from 'react'
import { toast } from 'sonner'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { UserPlus, Trash2, Crown, Shield, Eye, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import {
  PROJECT_ROLE_META,
  ProjectRole as ProjectRoleEnum,
  normalizeProjectRole,
} from '@/lib/enums'
import { jalaliDate } from '@/lib/date'
import { mediaUrl } from '@/shared/api/mediaUrl'
import { useAuth } from '@/features/auth/context/AuthContext'
import { projectsApi } from '../api/projectsApi'
import type { ProjectMemberDto } from '../types'
import { AddMemberModal } from './AddMemberModal'

interface Props {
  projectId: string
  members: ProjectMemberDto[]
  canManage: boolean
}

function RoleIcon({ role }: { role: ProjectRoleEnum }) {
  const Icon = role === 'Manager' ? Crown : role === 'Member' ? User : Eye
  return <Icon className="h-4 w-4" />
}

export function MembersList({ projectId, members, canManage }: Props) {
  const qc = useQueryClient()
  const { user, hasRole } = useAuth()
  const isAdmin = hasRole('Admin')
  const [addOpen, setAddOpen] = useState(false)
  const [removing, setRemoving] = useState<ProjectMemberDto | null>(null)

  const updateRoleMutation = useMutation({
    mutationFn: ({ memberId, role }: { memberId: string; role: ProjectRoleEnum }) =>
      projectsApi.updateMember(projectId, memberId, { role }),
    onSuccess: () => {
      toast.success('نقش عضو تغییر کرد')
      qc.invalidateQueries({ queryKey: ['project-members', projectId] })
    },
    onError: () => toast.error('خطا در تغییر نقش'),
  })

  const removeMutation = useMutation({
    mutationFn: (memberId: string) => projectsApi.removeMember(projectId, memberId),
    onSuccess: () => {
      toast.success('عضو حذف شد')
      qc.invalidateQueries({ queryKey: ['project-members', projectId] })
      qc.invalidateQueries({ queryKey: ['projects'] })
      setRemoving(null)
    },
    onError: () => toast.error('خطا در حذف عضو'),
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-medium">اعضای پروژه</h2>
          <p className="text-sm text-muted-foreground">{members.length} نفر</p>
        </div>
        {(canManage || isAdmin) && (
          <Button onClick={() => setAddOpen(true)} className="gap-2">
            <UserPlus className="h-4 w-4" />
            افزودن عضو
          </Button>
        )}
      </div>

      <div className="glass rounded-2xl border border-white/10 divide-y divide-white/5 overflow-hidden">
        {members.length === 0 && (
          <div className="p-8 text-center text-sm text-muted-foreground">
            هنوز عضوی به این پروژه اضافه نشده
          </div>
        )}

        {members.map((m) => {
          const isSelf = m.userId === user?.id
          const role = normalizeProjectRole(m.role)
          return (
            <div key={m.id} className="flex items-center gap-3 p-4 hover:bg-white/5 transition">
              <div className="h-10 w-10 rounded-full bg-white/10 flex items-center justify-center overflow-hidden shrink-0">
                {m.avatarUrl ? (
                  <img src={mediaUrl(m.avatarUrl) ?? ''} alt={m.userFullName} className="h-full w-full object-cover" />
                ) : (
                  <Shield className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium truncate">
                  {m.userFullName} {isSelf && <span className="text-xs text-muted-foreground">(شما)</span>}
                </p>
                <p dir="ltr" className="text-xs text-muted-foreground truncate">{m.userEmail}</p>
              </div>

              <div className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground">
                <RoleIcon role={role} />
                {PROJECT_ROLE_META[role].label}
              </div>

              {canManage && !isSelf && (
                <div className="flex items-center gap-2">
                  <Select
                    value={role}
                    onValueChange={(v) =>
                      v && updateRoleMutation.mutate({ memberId: m.id, role: normalizeProjectRole(v) })
                    }
                  >
                    <SelectTrigger className="h-8 w-28 text-xs">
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
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-rose-400 hover:bg-rose-500/10"
                    onClick={() => setRemoving(m)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}

              <div className="hidden md:block text-xs text-muted-foreground">
                {jalaliDate(m.joinedAt)}
              </div>
            </div>
          )
        })}
      </div>

      <AddMemberModal
        open={addOpen}
        onOpenChange={setAddOpen}
        projectId={projectId}
        existingUserIds={members.map((m) => m.userId)}
      />

      <Dialog open={!!removing} onOpenChange={(o) => !o && setRemoving(null)}>
        <DialogContent className="glass border-white/10">
          <DialogHeader>
            <DialogTitle>حذف عضو</DialogTitle>
            <DialogDescription>
              آیا از حذف «{removing?.userFullName}» از این پروژه مطمئن هستید؟
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setRemoving(null)} disabled={removeMutation.isPending}>
              انصراف
            </Button>
            <Button
              variant="destructive"
              onClick={() => removing && removeMutation.mutate(removing.id)}
              disabled={removeMutation.isPending}
            >
              {removeMutation.isPending ? 'در حال حذف...' : 'حذف'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

