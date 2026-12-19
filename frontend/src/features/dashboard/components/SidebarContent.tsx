import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Users, FolderKanban, BarChart3, Settings, UserCircle,
  LogOut, Tags, Calendar, CheckSquare, AtSign, Bell, ScrollText, FileText,
  ChevronDown, ChevronLeft,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from 'cn'
import { useAuth } from '@/features/auth/context/AuthContext'
import { FanKavLogo } from '@/shared/components/FanKavLogo'

interface Props {
  onNavigate?: () => void
}

type SidebarItem =
  | { kind: 'link'; href: string; label: string; icon: LucideIcon; adminOnly?: boolean }
  | { kind: 'group'; id: string; label: string; icon: LucideIcon; adminOnly?: boolean; children: { href: string; label: string; icon: LucideIcon }[] }

export default function SidebarContent({ onNavigate }: Props) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, hasRole, logout } = useAuth()
  const isAdmin = hasRole('Admin')

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = { tasks: true }
    if (pathname.startsWith('/users') || pathname.startsWith('/categories') || pathname.startsWith('/audit-logs')) {
      init.management = true
    }
    return init
  })

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const items: SidebarItem[] = [
    { kind: 'link', href: '/dashboard', label: 'داشبورد', icon: LayoutDashboard },
    {
      kind: 'group',
      id: 'tasks',
      label: 'کارها',
      icon: FolderKanban,
      children: [
        { href: '/my-tasks', label: 'وظایف من', icon: CheckSquare },
        { href: '/projects', label: 'پروژه‌ها', icon: FolderKanban },
        { href: '/calendar', label: 'تقویم', icon: Calendar },
        { href: '/mentions', label: 'اشاره‌ها', icon: AtSign },
      ],
    },
    { kind: 'link', href: '/my-reminders', label: 'یادآورها', icon: Bell },
    { kind: 'link', href: '/monthly-reports', label: 'گزارش‌های ماهانه', icon: FileText },
    { kind: 'link', href: '/profile', label: 'پروفایل من', icon: UserCircle },
    {
      kind: 'group',
      id: 'management',
      label: 'مدیریت',
      icon: Settings,
      adminOnly: true,
      children: [
        { href: '/users', label: 'کاربران', icon: Users },
        { href: '/categories', label: 'دسته‌بندی‌ها', icon: Tags },
        { href: '/audit-logs', label: 'لاگ فعالیت‌ها', icon: ScrollText },
      ],
    },
    ...(isAdmin
      ? [
          { kind: 'link' as const, href: '#reports', label: 'گزارش‌ها', icon: BarChart3 },
          { kind: 'link' as const, href: '#settings', label: 'تنظیمات', icon: Settings },
        ]
      : []),
  ]

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const isLinkActive = (href: string) =>
    href.startsWith('/') && (pathname === href || pathname.startsWith(href + '/'))

  const isGroupActive = (children: { href: string }[]) =>
    children.some((c) => isLinkActive(c.href))

  return (
    <div className="flex flex-col h-full min-h-0">
      <Link
        to="/"
        onClick={onNavigate}
        className="flex items-center gap-2 px-4 py-4 pr-12 border-b border-white/5 shrink-0"
      >
        <FanKavLogo size={40} className="shrink-0" />
        <div className="flex flex-col leading-tight min-w-0">
          <span className="font-bold text-foreground truncate">فنکاوی</span>
          <span className="text-[10px] text-muted-foreground tracking-widest truncate">پایدار پیشرو</span>
        </div>
      </Link>

      <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-3 space-y-1">
        {items.map((item) => {
          if (item.adminOnly && !isAdmin) return null

          if (item.kind === 'link') {
            const active = isLinkActive(item.href)
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                to={item.href}
                onClick={onNavigate}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all whitespace-nowrap',
                  active
                    ? 'bg-gradient-to-l from-blue-500/20 to-blue-500/5 text-foreground border border-blue-400/30'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/5 border border-transparent',
                )}
              >
                <Icon className={cn('size-4 shrink-0', active && 'text-blue-400')} />
                <span className="truncate">{item.label}</span>
              </Link>
            )
          }

          const Icon = item.icon
          const open = !!openGroups[item.id]
          const groupActive = isGroupActive(item.children)

          return (
            <div key={item.id} className="space-y-1">
              <button
                type="button"
                onClick={() => toggleGroup(item.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all whitespace-nowrap',
                  groupActive
                    ? 'text-foreground bg-white/5'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/5',
                )}
              >
                <Icon className={cn('size-4 shrink-0', groupActive && 'text-blue-400')} />
                <span className="flex-1 text-right truncate">{item.label}</span>
                {open ? (
                  <ChevronDown className="size-3.5 shrink-0 transition-transform" />
                ) : (
                  <ChevronLeft className="size-3.5 shrink-0 transition-transform" />
                )}
              </button>

              {open && (
                <div className="mr-3 pr-2 border-r border-white/10 space-y-1">
                  {item.children.map((child) => {
                    const active = isLinkActive(child.href)
                    const ChildIcon = child.icon
                    return (
                      <Link
                        key={child.href}
                        to={child.href}
                        onClick={onNavigate}
                        className={cn(
                          'flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-all whitespace-nowrap',
                          active
                            ? 'bg-gradient-to-l from-blue-500/15 to-transparent text-foreground border border-blue-400/20'
                            : 'text-muted-foreground hover:text-foreground hover:bg-white/5 border border-transparent',
                        )}
                      >
                        <ChildIcon className={cn('size-3.5 shrink-0', active && 'text-blue-400')} />
                        <span className="truncate">{child.label}</span>
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </nav>

      <div className="shrink-0 px-3 pb-3 pt-2 border-t border-white/5 space-y-2">
        <div className="glass rounded-2xl p-3 text-xs text-muted-foreground min-w-0">
          <p className="font-medium text-foreground mb-0.5 truncate">{user?.fullName}</p>
          <p dir="ltr" className="truncate">{user?.email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-rose-300 hover:bg-rose-500/10 transition-colors"
        >
          <LogOut className="size-4 shrink-0" />
          <span className="truncate">خروج از حساب</span>
        </button>
      </div>
    </div>
  )
}



