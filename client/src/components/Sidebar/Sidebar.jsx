import { 
  PieChart, 
  FileText, 
  Calendar, 
  Bell, 
  TrendingUp, 
  MessageSquare, 
  Settings, 
  LogOut 
} from 'lucide-react'
import SidebarItem from './SidebarItem'

const Sidebar = () => {
  const menuItems = [
    { icon: PieChart, label: 'Dashboard', path: '/' },
    { icon: FileText, label: 'Task', path: '/tasks' },
    { icon: Calendar, label: 'Calendar', path: '/calendar' },
    { icon: Bell, label: 'Reminder', path: '/reminder' },
    { icon: TrendingUp, label: 'Progress project', path: '/progress' },
    { icon: MessageSquare, label: 'Messages', path: '/messages' },
    { icon: Settings, label: 'Settings', path: '/settings' },
    { icon: LogOut, label: 'Sign Out', path: '/signout' },
  ]

  return (
    <aside className="sidebar-bg theme-transition w-64 min-h-screen">
      <div className="p-4">
        {/* Logo Section */}
        <div className="flex items-center space-x-3 mb-8 pt-2">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
            <div className="grid grid-cols-2 gap-0.5">
              <div className="w-1.5 h-1.5 bg-white rounded-sm"></div>
              <div className="w-1.5 h-1.5 bg-white rounded-sm"></div>
              <div className="w-1.5 h-1.5 bg-white rounded-sm"></div>
              <div className="w-1.5 h-1.5 bg-white rounded-sm"></div>
            </div>
          </div>
          <span className="text-secondary theme-transition font-medium text-lg">Your Dash</span>
        </div>

        {/* Navigation Menu */}
        <nav className="space-y-1">
          {menuItems.map((item, index) => (
            <SidebarItem
              key={index}
              icon={item.icon}
              label={item.label}
              path={item.path}
            />
          ))}
        </nav>
      </div>
    </aside>
  )
}

export default Sidebar