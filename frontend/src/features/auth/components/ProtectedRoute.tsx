import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { Role } from '../types'

interface Props {
  requiredRole?: Role
}

export default function ProtectedRoute({ requiredRole }: Props) {
  const { isAuthenticated, isLoading, hasRole } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="size-12 rounded-full border-4 border-blue-500/30 border-t-blue-400 animate-spin" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (requiredRole && !hasRole(requiredRole)) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center">
        <div className="glass rounded-3xl p-10 max-w-md">
          <h1 className="text-3xl font-bold text-foreground mb-3">دسترسی ندارید</h1>
          <p className="text-muted-foreground mb-6">این صفحه فقط برای مدیران سیستم قابل دسترسی است.</p>
          <a href="/dashboard" className="inline-block px-6 py-2 rounded-full bg-primary text-primary-foreground hover:opacity-90 transition">
            بازگشت به داشبورد
          </a>
        </div>
      </div>
    )
  }

  return <Outlet />
}
