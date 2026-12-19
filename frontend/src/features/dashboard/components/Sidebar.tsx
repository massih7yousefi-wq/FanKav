import SidebarContent from './SidebarContent'

export default function Sidebar() {
  return (
    <aside className="hidden lg:flex flex-col w-64 shrink-0 h-screen sticky top-0 glass border-l border-white/10">
      <SidebarContent />
    </aside>
  )
}
