import { CheckCircle, Clock, EyeOff, FolderPlus } from 'lucide-react'
import { useState, useEffect } from 'react'
import apiService from '../../services/api'

const TaskStats = () => {
  // State for task statistics - prepared for backend integration
  const [taskStats, setTaskStats] = useState({
    completed: 0,
    inProgress: 0,
    pending: 0,
    total: 0
  })

  const [loading, setLoading] = useState(false)

  // Fetch task statistics from API
  const fetchTaskStats = async () => {
    setLoading(true)
    console.log('Fetching task stats...') // Debug log
    try {
      const response = await apiService.getTaskStats()
      console.log('Task stats response:', response) // Debug log
      
      if (response.data) {
        const stats = {
          completed: response.data.completed,
          inProgress: response.data.inProgress,
          pending: response.data.pending,
          total: response.data.total
        }
        console.log('Setting task stats:', stats) // Debug log
        setTaskStats(stats)
      } else {
        console.log('No data in response:', response) // Debug log
      }
    } catch (error) {
      console.error('Error fetching task stats:', error)
    } finally {
      setLoading(false)
    }
  }

  // Effect hook for initial data load
  useEffect(() => {
    fetchTaskStats()
  }, [])

  const taskCards = [
    {
      title: 'Completed Task',
      count: taskStats.completed,
      icon: CheckCircle,
      bgColor: 'bg-green-500'
    },
    {
      title: 'In Progress Task',
      count: taskStats.inProgress,
      icon: Clock,
      bgColor: 'bg-orange-500'
    },
    {
      title: 'Pending Task',
      count: taskStats.pending,
      icon: EyeOff,
      bgColor: 'bg-blue-500'
    },
    {
      title: 'Total Tasks',
      count: taskStats.total,
      icon: FolderPlus,
      bgColor: 'bg-pink-500'
    }
  ]

  return (
    <div className="mb-8">
      {/* Task Statistics Cards - Single row on desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {taskCards.map((card, index) => (
          <div
            key={index}
            className={`${card.bgColor} rounded-3xl p-6 text-white relative overflow-hidden transition-transform hover:scale-105 cursor-pointer`}
          >
            {/* Card content */}
            <div>
              <h3 className="text-lg font-medium text-white mb-2">
                {card.title}
              </h3>
              <div className="flex items-center justify-between">
                <div className="text-4xl font-bold text-white">
                  {loading ? (
                    <div className="animate-pulse bg-white/20 h-10 w-12 rounded"></div>
                  ) : (
                    card.count
                  )}
                </div>
                
                {/* Icon aligned with number */}
                <div className="flex-shrink-0">
                  <card.icon size={48} className="text-white opacity-90" strokeWidth={1.5} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default TaskStats