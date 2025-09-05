import { MoreHorizontal } from 'lucide-react'

const MoreOptions = () => {
  return (
    <button className="w-8 h-8 rounded-lg bg-gray-700 hover:bg-gray-600 flex items-center justify-center transition-colors">
      <MoreHorizontal size={16} className="text-gray-300" />
    </button>
  )
}

export default MoreOptions