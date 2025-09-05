import { useState } from 'react'
import { ChevronDown, User, Settings, LogOut } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

const ProfileMenu = () => {
  const [isOpen, setIsOpen] = useState(false)
  const { user, logout } = useAuth()

  const toggleMenu = () => setIsOpen(!isOpen)

  return (
    <div className="relative">
      <button
        onClick={toggleMenu}
        className="flex items-center space-x-3 hover:bg-[#3a3d4a] rounded-lg px-3 py-2 transition-colors"
      >
        <img
          src="/assets/avatars/ritika.svg"
          alt="Profile"
          className="w-8 h-8 rounded-full object-cover"
        />
        <div className="text-left">
          <div className="text-white text-sm font-medium">Ritika</div>
          <div className="text-gray-400 text-xs">ritika@gmail.com</div>
        </div>
        <ChevronDown size={16} className="text-gray-400" />
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-56 bg-[#2a2d3a] rounded-lg shadow-lg border border-gray-600 py-1 z-20">
            <div className="px-4 py-3 border-b border-gray-600">
              <p className="text-sm font-medium text-white">Ritika</p>
              <p className="text-sm text-gray-400">ritika@gmail.com</p>
            </div>
            
            <button className="flex items-center space-x-3 w-full px-4 py-2 text-sm text-gray-300 hover:bg-[#3a3d4a]">
              <User size={16} />
              <span>Profile</span>
            </button>
            
            <button className="flex items-center space-x-3 w-full px-4 py-2 text-sm text-gray-300 hover:bg-[#3a3d4a]">
              <Settings size={16} />
              <span>Settings</span>
            </button>
            
            <hr className="my-1 border-gray-600" />
            
            <button
              onClick={logout}
              className="flex items-center space-x-3 w-full px-4 py-2 text-sm text-red-400 hover:bg-red-900/20"
            >
              <LogOut size={16} />
              <span>Sign out</span>
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default ProfileMenu