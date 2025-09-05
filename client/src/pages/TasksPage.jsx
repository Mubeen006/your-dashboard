import { useState, useEffect } from 'react'
import { Plus, Search, Filter, MoreVertical } from 'lucide-react'
import TaskModal from '../components/TaskModal'
import TaskActions from '../components/TaskActions'
import TaskStatusBadge from '../components/TaskStatusBadge'
import apiService from '../services/api'

const TasksPage = () => {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalTasks, setTotalTasks] = useState(0)
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [users, setUsers] = useState([])
  const tasksPerPage = 10

  // Fetch tasks from backend with pagination
  const fetchTasks = async (page = 1, limit = 10, search = '', status = 'all') => {
    setLoading(true)
    try {
      const params = { page: page - 1, limit } // Convert to 0-based indexing for backend
      if (search) params.search = search
      if (status !== 'all') params.status = status

      console.log('Fetching tasks with params:', params) // Debug log
      const response = await apiService.getTasks(params)
      console.log('Tasks response:', response) // Debug log
      
      if (response.data) {
        setTasks(response.data.tasks || [])
        setTotalTasks(response.data.pagination?.total || 0)
      } else {
        console.error('Failed to fetch tasks:', response.message)
        setTasks([])
        setTotalTasks(0)
      }
    } catch (error) {
      console.error('Error fetching tasks:', error)
      setTasks([])
      setTotalTasks(0)
    } finally {
      setLoading(false)
    }
  }

  // Fetch users for task assignment
  const fetchUsers = async () => {
    try {
      const response = await apiService.getUsers()
      if (response.data) {
        setUsers(response.data.users || [])
      }
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }

  const handleSearch = (e) => {
    setSearchTerm(e.target.value)
    setCurrentPage(1)
  }

  const handleFilterChange = (status) => {
    setFilterStatus(status)
    setCurrentPage(1)
  }

  const handlePageChange = (page) => {
    setCurrentPage(page)
  }

  const handleTaskCreated = (newTask) => {
    setTasks(prev => [newTask, ...prev])
    setTotalTasks(prev => prev + 1)
  }

  const handleTaskUpdated = (updatedTask) => {
    setTasks(prev => prev.map(task => 
      task.id === updatedTask.id ? updatedTask : task
    ))
  }

  const handleTaskDeleted = (taskId) => {
    setTasks(prev => prev.filter(task => task.id !== taskId))
    setTotalTasks(prev => prev - 1)
  }

  const handleEditTask = (task) => {
    setEditingTask(task)
    setShowTaskModal(true)
  }

  const handleCloseModal = () => {
    setShowTaskModal(false)
    setEditingTask(null)
  }

  const totalPages = Math.ceil(totalTasks / tasksPerPage)

  useEffect(() => {
    fetchTasks(currentPage, tasksPerPage, searchTerm, filterStatus)
  }, [currentPage, searchTerm, filterStatus])

  useEffect(() => {
    fetchUsers()
  }, [])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-primary theme-transition mb-2">Tasks</h1>
          <p className="text-muted theme-transition">Manage and track all your tasks</p>
        </div>
        <button 
          onClick={() => setShowTaskModal(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2 transition-colors"
        >
          <Plus size={16} />
          <span>Add Task</span>
        </button>
      </div>

      {/* Filters and Search */}
      <div className="card-bg theme-transition rounded-lg p-6">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={handleSearch}
              className="w-full pl-10 pr-4 py-2 input-bg theme-transition rounded-lg placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center space-x-2">
            <Filter size={20} className="text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => handleFilterChange(e.target.value)}
              className="input-bg theme-transition rounded-lg px-3 py-2 text-primary focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in progress">In Progress</option>
              <option value="Complete">Complete</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tasks List */}
      <div className="card-bg theme-transition rounded-lg p-6">
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="flex items-center space-x-4 p-4 bg-gray-700/30 rounded-lg">
                  <div className="bg-gray-600 h-4 w-32 rounded"></div>
                  <div className="bg-gray-600 h-4 w-24 rounded"></div>
                  <div className="bg-gray-600 h-4 w-20 rounded"></div>
                  <div className="bg-gray-600 h-4 w-16 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {tasks.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-600">
                      <th className="text-left text-muted theme-transition font-medium py-3 px-4">Task Name</th>
                      <th className="text-left text-muted theme-transition font-medium py-3 px-4">Assigned To</th>
                      <th className="text-left text-muted theme-transition font-medium py-3 px-4">Status</th>
                      <th className="text-left text-muted theme-transition font-medium py-3 px-4">Progress</th>
                      <th className="text-left text-muted theme-transition font-medium py-3 px-4">Due Date</th>
                      <th className="text-left text-muted theme-transition font-medium py-3 px-4">Priority</th>
                      <th className="text-left text-muted theme-transition font-medium py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tasks.map((task) => (
                      <tr key={task.id} className="border-b border-gray-700 hover:bg-gray-700/30">
                        <td className="py-4 px-4">
                          <div>
                            <span className="text-primary theme-transition font-medium">{task.name}</span>
                            {task.description && (
                              <p className="text-muted theme-transition text-sm mt-1">{task.description}</p>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-secondary theme-transition">
                            {task.assignedToName || task.assignedTo?.name || 'Unassigned'}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <TaskStatusBadge status={task.status} />
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-2">
                            <div className="flex-1 bg-gray-600 rounded-full h-2 min-w-[80px]">
                              <div
                                className={`h-2 rounded-full ${
                                  task.status === 'Complete' ? 'bg-green-500' :
                                  task.status === 'in progress' ? 'bg-orange-500' :
                                  'bg-gray-500'
                                }`}
                                style={{ width: `${task.progress}%` }}
                              ></div>
                            </div>
                            <span className="text-xs text-gray-400 min-w-[30px]">{task.progress}%</span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-secondary theme-transition">{task.date}</span>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            task.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                            task.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                            'bg-green-500/20 text-green-400'
                          }`}>
                            {task.priority}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <TaskActions
                            task={task}
                            onTaskUpdated={handleTaskUpdated}
                            onTaskDeleted={handleTaskDeleted}
                            onEditTask={handleEditTask}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-400 text-lg">No tasks found</p>
                <p className="text-gray-500 text-sm mt-2">Try adjusting your search or filter criteria</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between card-bg theme-transition rounded-lg p-4">
          <div className="text-muted theme-transition text-sm">
            Showing {((currentPage - 1) * tasksPerPage) + 1} to {Math.min(currentPage * tasksPerPage, totalTasks)} of {totalTasks} tasks
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1 rounded bg-gray-700 dark:bg-gray-700 light:bg-gray-200 text-secondary hover:bg-gray-600 dark:hover:bg-gray-600 light:hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed theme-transition"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`px-3 py-1 rounded theme-transition ${
                  currentPage === page
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-700 dark:bg-gray-700 light:bg-gray-200 text-secondary hover:bg-gray-600 dark:hover:bg-gray-600 light:hover:bg-gray-300'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-1 rounded bg-gray-700 dark:bg-gray-700 light:bg-gray-200 text-secondary hover:bg-gray-600 dark:hover:bg-gray-600 light:hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed theme-transition"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Task Modal */}
      <TaskModal
        isOpen={showTaskModal}
        onClose={handleCloseModal}
        onTaskCreated={handleTaskCreated}
        onTaskUpdated={handleTaskUpdated}
        task={editingTask}
        users={users}
      />
    </div>
  )
}

export default TasksPage