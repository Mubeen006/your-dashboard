import { CheckCircle, Circle } from 'lucide-react'

const TaskRow = ({ task }) => {
  const priorityColors = {
    high: 'text-red-600 bg-red-50',
    medium: 'text-yellow-600 bg-yellow-50',
    low: 'text-green-600 bg-green-50',
  }

  return (
    <div className="p-4 flex items-center space-x-4 hover:bg-gray-50">
      <button className="text-gray-400 hover:text-blue-600">
        {task.completed ? (
          <CheckCircle size={20} className="text-green-600" />
        ) : (
          <Circle size={20} />
        )}
      </button>
      
      <div className="flex-1">
        <p className={`text-sm font-medium ${task.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
          {task.title}
        </p>
      </div>
      
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${priorityColors[task.priority]}`}>
        {task.priority}
      </span>
    </div>
  )
}

export default TaskRow