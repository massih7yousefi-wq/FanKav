import { Outlet } from 'react-router-dom'
import Sidebar from '@/features/dashboard/components/Sidebar'
import TopBar from '@/features/dashboard/components/TopBar'
import { ChatWidget } from '@/features/chat/components/ChatWidget'

export default function DashboardLayout() {
  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 p-6 lg:p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
      <ChatWidget />
    </div>
  )
}
