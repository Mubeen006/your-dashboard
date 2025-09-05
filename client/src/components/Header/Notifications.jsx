import { Bell } from 'lucide-react'

const Notifications = () => {
  const unreadCount = 3 // This would come from your state/API

  return (
    <button className="relative w-9 h-9 rounded-lg bg-[#3a3d4a] hover:bg-[#4a4d5a] flex items-center justify-center transition-colors">
      <Bell size={18} className="text-gray-300" />
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
    </button>
  )
}

export default Notifications