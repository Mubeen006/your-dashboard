import { Link, useLocation } from 'react-router-dom'

const SidebarItem = ({ icon: Icon, label, path }) => {
  const location = useLocation()
  const isActive = location.pathname === path

  return (
    <Link
      to={path}
      className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
        isActive
          ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
          : 'text-muted hover:text-primary hover-bg dark:hover:bg-gray-700/50 light:hover:bg-gray-100'
      }`}
    >
      <Icon 
        size={20} 
        className={`transition-colors duration-300 ${
          isActive ? 'text-white' : 'text-muted group-hover:text-primary'
        }`}
      />
      <span className={`font-medium transition-colors duration-300 ${
        isActive ? 'text-white' : 'text-muted group-hover:text-primary'
      }`}>
        {label}
      </span>
    </Link>
  )
}

export default SidebarItem