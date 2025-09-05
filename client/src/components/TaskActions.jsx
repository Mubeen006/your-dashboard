import { useState } from 'react'
import { MoreVertical, Edit, Trash2, CheckCircle, Play, Pause, RotateCcw } from 'lucide-react'
import apiService from '../services/api'

const TaskActions = ({ task, onTaskUpdated, onTaskDeleted, onEditTask }) => {
  const [showMenu, setShowMenu] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleStatusChange = async (newStatus) => {
    setLoading(true)
    try {
      const response = await apiService.updateTaskStatus(task.id, newStatus)
      if (response.success) {
        // Update the task with new status and potentially new progress
        const updatedTask = { 
          ...task, 
          status: newStatus,
          progress: newStatus === 'Complete' ? 100 : 
                   newStatus === 'pending' ? 0 : 
                   task.progress
        }
        onTaskUpdated(updatedTask)
      }
    } catch (error) {
      console.error('Error updating task status:', error)
    } finally {
      setLoading(false)
      setShowMenu(false)
    }
  }

  const handleCompleteTask = async () => {
    setLoading(true)
    try {
      const response = await apiService.completeTask(task.id)
      if (response.success) {
        onTaskUpdated({ ...task, status: 'Complete', progress: 100 })
      }
    } catch (error) {
      console.error('Error completing task:', error)
    } finally {
      setLoading(false)
      setShowMenu(false)
    }
  }

  const handleDeleteTask = async () => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return
    }

    setLoading(true)
    try {
      const response = await apiService.deleteTask(task.id)
      if (response.success) {
        onTaskDeleted(task.id)
      }
    } catch (error) {
      console.error('Error deleting task:', error)
    } finally {
      setLoading(false)
      setShowMenu(false)
    }
  }

  const getStatusActions = () => {
    const actions = []
    
    if (task.status !== 'Complete') {
      actions.push({
        icon: CheckCircle,
        label: 'Mark Complete',
        action: handleCompleteTask,
        className: 'text-green-400 hover:bg-green-500/20'
      })
    }

    if (task.status === 'pending') {
      actions.push({
        icon: Play,
        label: 'Start Progress',
        action: () => handleStatusChange('in progress'),
        className: 'text-blue-400 hover:bg-blue-500/20'
      })
    }

    if (task.status === 'in progress') {
      actions.push({
        icon: Pause,
        label: 'Pause Task',
        action: () => handleStatusChange('paused'),
        className: 'text-yellow-400 hover:bg-yellow-500/20'
      })
    }

    if (task.status === 'paused') {
      actions.push({
        icon: Play,
        label: 'Resume Task',
        action: () => handleStatusChange('in progress'),
        className: 'text-blue-400 hover:bg-blue-500/20'
      })
    }

    if (task.status === 'Complete') {
      actions.push({
        icon: RotateCcw,
        label: 'Reopen Task',
        action: () => handleStatusChange('pending'),
        className: 'text-orange-400 hover:bg-orange-500/20'
      })
    }

    return actions
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        disabled={loading}
        className="p-2 text-gray-400 hover:text-gray-300 hover:bg-gray-700/50 rounded-lg transition-colors disabled:opacity-50"
      >
        <MoreVertical size={16} />
      </button>

      {showMenu && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setShowMenu(false)}
          />
          
          {/* Menu */}
          <div className="absolute right-0 top-full mt-1 w-48 card-bg theme-transition border border-gray-600 rounded-lg shadow-lg z-20">
            <div className="py-1">
              {/* Edit Task */}
              <button
                onClick={() => {
                  onEditTask(task)
                  setShowMenu(false)
                }}
                className="w-full px-4 py-2 text-left text-sm text-secondary hover:bg-gray-700/50 flex items-center space-x-2 transition-colors"
              >
                <Edit size={16} />
                <span>Edit Task</span>
              </button>

              {/* Status Actions */}
              {getStatusActions().map((action, index) => (
                <button
                  key={index}
                  onClick={action.action}
                  disabled={loading}
                  className={`w-full px-4 py-2 text-left text-sm flex items-center space-x-2 transition-colors disabled:opacity-50 ${action.className}`}
                >
                  <action.icon size={16} />
                  <span>{action.label}</span>
                </button>
              ))}

              {/* Divider */}
              <div className="border-t border-gray-600 my-1" />

              {/* Delete Task */}
              <button
                onClick={handleDeleteTask}
                disabled={loading}
                className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-red-500/20 flex items-center space-x-2 transition-colors disabled:opacity-50"
              >
                <Trash2 size={16} />
                <span>Delete Task</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default TaskActions