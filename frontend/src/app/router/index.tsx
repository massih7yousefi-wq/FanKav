import { createBrowserRouter, Navigate } from 'react-router-dom'
import PublicLayout from '@/layouts/PublicLayout'
import DashboardLayout from '@/layouts/DashboardLayout'
import HomePage from '@/features/home/pages/HomePage'
import DashboardPage from '@/features/dashboard/pages/DashboardPage'
import LoginPage from '@/features/auth/pages/LoginPage'
import ProtectedRoute from '@/features/auth/components/ProtectedRoute'
import UsersPage from '@/features/users/pages/UsersPage'
import ProfilePage from '@/features/profile/pages/ProfilePage'
import { CategoriesPage } from '@/features/categories/pages/CategoriesPage'
import { ProjectsPage } from '@/features/projects/pages/ProjectsPage'
import { ProjectDetailPage } from '@/features/projects/pages/ProjectDetailPage'
import { CalendarPage } from '@/features/calendar/pages/CalendarPage'
import { MyTasksPage } from '@/features/tasks/pages/MyTasksPage'
import { MentionsPage } from '@/features/mentions/pages/MentionsPage'
import { MyRemindersPage } from '@/features/reminders/pages/MyRemindersPage'
import { AuditLogsPage } from '@/features/audit-logs/pages/AuditLogsPage'
import { MonthlyReportsPage } from '@/features/monthly-reports/pages/MonthlyReportsPage'
import { MonthlyReportDetailPage } from '@/features/monthly-reports/pages/MonthlyReportDetailPage'
import { PageErrorBoundary } from '@/shared/components/PageErrorBoundary'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <PublicLayout />,
    children: [{ path: '/', element: <HomePage /> }],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/my-tasks', element: <MyTasksPage /> },
          { path: '/calendar', element: <CalendarPage /> },
          { path: '/mentions', element: <MentionsPage /> },
          { path: '/my-reminders', element: <MyRemindersPage /> },
          { path: '/profile', element: <ProfilePage /> },
          { path: '/projects', element: <ProjectsPage /> },
          { path: '/projects/:id', element: <ProjectDetailPage /> },
          { path: '/monthly-reports', element: <PageErrorBoundary label="گزارش‌های ماهانه"><MonthlyReportsPage /></PageErrorBoundary> },
          { path: '/monthly-reports/:id', element: <MonthlyReportDetailPage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute requiredRole="Admin" />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { path: '/users', element: <UsersPage /> },
          { path: '/categories', element: <CategoriesPage /> },
          { path: '/audit-logs', element: <AuditLogsPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])






