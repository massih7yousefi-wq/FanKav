import { useState } from 'react'
import { Bell, Menu, Search } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/context/AuthContext'
import { mediaUrl } from '@/shared/api/mediaUrl'
import { TimerWidget } from '@/features/timers/components/TimerWidget'
import SidebarContent from '@/features/dashboard/components/SidebarContent'
import {
  Sheet, SheetContent, SheetTitle,
} from '@/components/ui/sheet'

export default function TopBar() {
  const { user } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const initials = user?.fullName.split(' ').map((s) => s[0]).slice(0, 2).join('‌') ?? ''

  return (
    <>
      <header className="sticky top-0 z-40 glass border-b border-white/10 h-16 flex items-center gap-3 px-4 sm:px-6">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden rounded-full shrink-0"
          onClick={() => setMenuOpen(true)}
          aria-label="باز کردن منو"
        >
          <Menu className="size-5" />
        </Button>

        <div className="flex-1 flex items-center gap-3 max-w-md">
          <div className="relative w-full">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="جستجو..."
              className="w-full h-10 pr-10 pl-4 rounded-full bg-white/5 border border-white/10 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-400/40 transition-all"
            />
          </div>
        </div>

        <div className="hidden md:block">
          <TimerWidget />
        </div>

        <Button variant="ghost" size="icon" className="rounded-full relative shrink-0">
          <Bell className="size-5" />
          <span className="absolute top-2 left-2 size-2 rounded-full bg-blue-400 shadow-lg shadow-blue-400/60" />
        </Button>

        <div className="flex items-center gap-3 pr-3 border-r border-white/10">
          <div className="hidden sm:flex flex-col items-end leading-tight">
            <span className="text-sm font-medium text-foreground">{user?.fullName}</span>
            <span className="text-xs text-muted-foreground">
              {user?.roles[0] === 'Admin' ? 'مدیر سیستم' : 'همکار'}
            </span>
          </div>
          <Avatar className="size-9 ring-2 ring-blue-400/40 shrink-0">
            {user?.avatarUrl ? <AvatarImage src={mediaUrl(user.avatarUrl) ?? ''} alt={user.fullName} /> : null}
            <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white text-sm font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>
        </div>
      </header>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="right" className="w-72 p-0 glass border-white/10 overflow-y-auto">
          <SheetTitle className="sr-only">منوی اصلی</SheetTitle>
          <div className="pt-8">
            <SidebarContent onNavigate={() => setMenuOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}



