import { Sun, Moon } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme()

  return (
    <button
      onClick={toggleTheme}
      className="relative w-9 h-9 rounded-lg bg-[#3a3d4a] hover:bg-[#4a4d5a] dark:bg-[#3a3d4a] dark:hover:bg-[#4a4d5a] light:bg-gray-200 light:hover:bg-gray-300 flex items-center justify-center transition-all duration-300 overflow-hidden"
      title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
    >
      {/* Sun Icon for Light Mode */}
      <Sun 
        size={18} 
        className={`absolute transition-all duration-300 transform ${
          theme === 'light' 
            ? 'text-yellow-500 rotate-0 scale-100 opacity-100' 
            : 'text-gray-300 rotate-90 scale-75 opacity-0'
        }`}
      />
      
      {/* Moon Icon for Dark Mode */}
      <Moon 
        size={18} 
        className={`absolute transition-all duration-300 transform ${
          theme === 'dark' 
            ? 'text-blue-400 rotate-0 scale-100 opacity-100' 
            : 'text-gray-600 -rotate-90 scale-75 opacity-0'
        }`}
      />
    </button>
  )
}

export default ThemeToggle