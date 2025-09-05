import { CheckCircle, Clock, Play, Pause, XCircle } from 'lucide-react'

const TaskStatusBadge = ({ status, size = 'sm' }) => {
  const getStatusConfig = (status) => {
    switch (status) {
      case 'Complete':
        return {
          icon: CheckCircle,
          className: 'bg-green-500/20 text-green-400 border-green-500/30',
          label: 'Complete'
        }
      case 'in progress':
        return {
          icon: Play,
          className: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
          label: 'In Progress'
        }
      case 'paused':
        return {
          icon: Pause,
          className: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
          label: 'Paused'
        }
      case 'Closed':
        return {
          icon: XCircle,
          className: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
          label: 'Closed'
        }
      case 'pending':
      default:
        return {
          icon: Clock,
          className: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
          label: 'Pending'
        }
    }
  }

  const config = getStatusConfig(status)
  const Icon = config.icon
  
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base'
  }

  const iconSizes = {
    sm: 12,
    md: 14,
    lg: 16
  }

  return (
    <span className={`inline-flex items-center space-x-1 rounded-full border font-medium ${config.className} ${sizeClasses[size]}`}>
      <Icon size={iconSizes[size]} />
      <span>{config.label}</span>
    </span>
  )
}

export default TaskStatusBadge