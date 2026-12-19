import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/features/auth/context/AuthContext'
import { projectsApi } from '../api/projectsApi'
import type { ProjectRole } from '@/lib/enums'

export function useProjectRole(projectId: string | undefined) {
  const { user, hasRole } = useAuth()
  const isAdmin = hasRole('Admin')

  const { data: members = [], isLoading } = useQuery({
    queryKey: ['project-members', projectId],
    queryFn: () => projectsApi.listMembers(projectId!),
    enabled: !!projectId,
  })

  const myMembership = members.find((m) => m.userId === user?.id)
  const projectRole: ProjectRole | null = myMembership?.role ?? null

  const canManage =
    isAdmin || projectRole === 'Manager'

  const canEdit = canManage || projectRole === 'Member'
  const canView = isAdmin || !!projectRole

  return { members, isLoading, projectRole, isAdmin, canManage, canEdit, canView }
}
