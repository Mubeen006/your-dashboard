import { useState, useEffect } from 'react'
import { Plus, Search, Filter, Bell, Clock, CheckCircle, AlertCircle, MoreVertical, Edit, Trash2, Play } from 'lucide-react'
import ReminderModal from '../components/ReminderModal'
import apiService from '../services/api'

const RemindersPage = () => {
  const [reminders, setReminders] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalReminders, setTotalReminders] = useState(0)
  const [showReminderModal, setShowReminderModal] = useState(false)
  const [editingReminder, setEditingReminder] = useState(null)
  const [activeDropdown, setActiveDropdown] = useState(null)
  const remindersPerPage = 10

  // Fetch reminders from backend with pagination
  const fetchReminders = async (page = 1, limit = 10, search = '', status = 'all', priority = 'all') => {
    setLoading(true)
    try {
      // Start with basic pagination parameters
      const params = { page: page - 1, limit } // Convert to 0-based indexing for backend
      
      // Add search if provided
      if (search && search.trim()) {
        params.search = search.trim()
      }

      console.log('Fetching reminders with params:', params) // Debug log
      const response = await apiService.getReminders(params)
      console.log('Reminders response:', response) // Debug log
      
      if (response && response.data) {
        let reminders = response.data.reminders || []
        
        // Apply client-side filtering if backend doesn't support it
        if (status !== 'all') {
          reminders = reminders.filter(reminder => {
            const reminderStatus = (reminder.status || 'active').toLowerCase()
            const filterStatus = status.toLowerCase()
            
            // Handle status mapping
            if (filterStatus === 'pending' || filterStatus === 'active') {
              return reminderStatus === 'active' || reminderStatus === 'pending'
            }
            return reminderStatus === filterStatus
          })
        }
        
        if (priority !== 'all') {
          reminders = reminders.filter(reminder => {
            const reminderPriority = (reminder.priority || 'medium').toLowerCase()
            return reminderPriority === priority.toLowerCase()
          })
        }
        
        setReminders(reminders)
        setTotalReminders(response.data.pagination?.total || response.data.total || reminders.length)
      } else if (response && response.success === false) {
        console.error('Failed to fetch reminders:', response.message)
        setReminders([])
        setTotalReminders(0)
      } else {
        // Handle case where response structure is different
        console.log('Unexpected response structure:', response)
        setReminders([])
        setTotalReminders(0)
      }
    } catch (error) {
      console.error('Error fetching reminders:', error)
      
      // Try a simpler approach - fetch all reminders without any parameters
      try {
        console.log('Retrying with no parameters due to error')
        const fallbackResponse = await apiService.getReminders({})
        console.log('Fallback response:', fallbackResponse)
        
        if (fallbackResponse && fallbackResponse.data) {
          let reminders = fallbackResponse.data.reminders || []
          
          // Apply all filters client-side
          if (search && search.trim()) {
            const searchTerm = search.trim().toLowerCase()
            reminders = reminders.filter(reminder => 
              (reminder.title || reminder.name || '').toLowerCase().includes(searchTerm) ||
              (reminder.description || '').toLowerCase().includes(searchTerm)
            )
          }
          
          if (status !== 'all') {
            reminders = reminders.filter(reminder => {
              const reminderStatus = (reminder.status || 'active').toLowerCase()
              const filterStatus = status.toLowerCase()
              
              if (filterStatus === 'pending' || filterStatus === 'active') {
                return reminderStatus === 'active' || reminderStatus === 'pending'
              }
              return reminderStatus === filterStatus
            })
          }
          
          if (priority !== 'all') {
            reminders = reminders.filter(reminder => {
              const reminderPriority = (reminder.priority || 'medium').toLowerCase()
              return reminderPriority === priority.toLowerCase()
            })
          }
          
          // Apply pagination client-side
          const startIndex = (page - 1) * limit
          const paginatedReminders = reminders.slice(startIndex, startIndex + limit)
          
          setReminders(paginatedReminders)
          setTotalReminders(reminders.length)
        } else {
          setReminders([])
          setTotalReminders(0)
        }
      } catch (fallbackError) {
        console.error('Fallback fetch also failed:', fallbackError)
        setReminders([])
        setTotalReminders(0)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    setSearchTerm(e.target.value)
    setCurrentPage(1)
  }

  const handleStatusFilter = (status) => {
    setFilterStatus(status)
    setCurrentPage(1)
  }

  const handlePriorityFilter = (priority) => {
    setFilterPriority(priority)
    setCurrentPage(1)
  }

  const handlePageChange = (page) => {
    setCurrentPage(page)
  }

  const handleAddReminder = () => {
    setEditingReminder(null)
    setShowReminderModal(true)
  }

  const handleEditReminder = (reminder) => {
    setEditingReminder(reminder)
    setShowReminderModal(true)
    setActiveDropdown(null)
  }

  const handleDeleteReminder = async (reminderId) => {
    if (!window.confirm('Are you sure you want to delete this reminder?')) {
      return
    }

    try {
      const response = await apiService.deleteReminder(reminderId)
      if (response.success) {
        setReminders(prev => prev.filter(reminder => (reminder.id || reminder._id) !== reminderId))
        setTotalReminders(prev => prev - 1)
        console.log('Reminder deleted successfully')
      } else {
        console.error('Failed to delete reminder:', response.message)
        alert(`Failed to delete reminder: ${response.message}`)
      }
    } catch (error) {
      console.error('Error deleting reminder:', error)
      alert('Failed to delete reminder. Please try again.')
    } finally {
      setActiveDropdown(null)
    }
  }

  const handleCompleteReminder = async (reminderId) => {
    try {
      const response = await apiService.completeReminder(reminderId)
      if (response.success) {
        setReminders(prev => prev.map(reminder => 
          (reminder.id || reminder._id) === reminderId 
            ? { ...reminder, status: 'completed' } 
            : reminder
        ))
        console.log('Reminder completed successfully')
      } else {
        console.error('Failed to complete reminder:', response.message)
        alert(`Failed to complete reminder: ${response.message}`)
      }
    } catch (error) {
      console.error('Error completing reminder:', error)
      alert('Failed to complete reminder. Please try again.')
    } finally {
      setActiveDropdown(null)
    }
  }

  const handleSnoozeReminder = async (reminderId) => {
    const snoozeMinutes = prompt('Snooze for how many minutes?', '15')
    if (!snoozeMinutes || isNaN(snoozeMinutes)) return

    try {
      const snoozeUntil = new Date(Date.now() + parseInt(snoozeMinutes) * 60000).toISOString()
      const response = await apiService.snoozeReminder(reminderId, snoozeUntil)
      if (response.success) {
        setReminders(prev => prev.map(reminder => 
          (reminder.id || reminder._id) === reminderId 
            ? { ...reminder, status: 'snoozed', snoozeUntil } 
            : reminder
        ))
        console.log('Reminder snoozed successfully')
      } else {
        console.error('Failed to snooze reminder:', response.message)
        alert(`Failed to snooze reminder: ${response.message}`)
      }
    } catch (error) {
      console.error('Error snoozing reminder:', error)
      alert('Failed to snooze reminder. Please try again.')
    } finally {
      setActiveDropdown(null)
    }
  }

  const handleReminderCreated = (newReminder) => {
    setReminders(prev => [newReminder, ...prev])
    setTotalReminders(prev => prev + 1)
    // Refresh the list to get updated data
    fetchReminders(currentPage, remindersPerPage, searchTerm, filterStatus, filterPriority)
  }

  const handleReminderUpdated = (updatedReminder) => {
    setReminders(prev => prev.map(reminder => 
      (reminder.id || reminder._id) === (updatedReminder.id || updatedReminder._id) 
        ? updatedReminder 
        : reminder
    ))
  }

  const handleCloseReminderModal = () => {
    setShowReminderModal(false)
    setEditingReminder(null)
  }

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return <CheckCircle size={16} className="text-green-400" />
      case 'snoozed':
        return <Clock size={16} className="text-blue-400" />
      case 'overdue':
        return <AlertCircle size={16} className="text-red-400" />
      case 'pending':
        return <Clock size={16} className="text-yellow-400" />
      case 'active':
        return <Bell size={16} className="text-orange-400" />
      default:
        return <Bell size={16} className="text-gray-400" />
    }
  }

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return 'bg-green-500/20 text-green-400'
      case 'snoozed':
        return 'bg-blue-500/20 text-blue-400'
      case 'overdue':
        return 'bg-red-500/20 text-red-400'
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-400'
      case 'active':
        return 'bg-orange-500/20 text-orange-400'
      default:
        return 'bg-gray-500/20 text-gray-400'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'urgent':
        return 'bg-red-600/20 text-red-300'
      case 'high':
        return 'bg-red-500/20 text-red-400'
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-400'
      case 'low':
        return 'bg-green-500/20 text-green-400'
      default:
        return 'bg-gray-500/20 text-gray-400'
    }
  }

  const getCategoryColor = (category) => {
    switch (category) {
      case 'meeting':
        return 'bg-blue-500/20 text-blue-400'
      case 'task':
        return 'bg-purple-500/20 text-purple-400'
      case 'deadline':
        return 'bg-red-500/20 text-red-400'
      case 'event':
        return 'bg-green-500/20 text-green-400'
      default:
        return 'bg-gray-500/20 text-gray-400'
    }
  }

  const getStatsData = () => {
    const allReminders = reminders // In real app, this would be all reminders, not just current page
    return {
      total: totalReminders,
      pending: allReminders.filter(r => r.status?.toLowerCase() === 'pending' || r.status?.toLowerCase() === 'active').length,
      completed: allReminders.filter(r => r.status?.toLowerCase() === 'completed').length,
      overdue: allReminders.filter(r => r.status?.toLowerCase() === 'overdue').length
    }
  }

  // Get reminder ID helper
  const getReminderId = (reminder) => reminder.id || reminder._id

  // Action dropdown component
  const ReminderActions = ({ reminder }) => {
    const reminderId = getReminderId(reminder)
    const isCompleted = reminder.status?.toLowerCase() === 'completed'
    const isSnoozed = reminder.status?.toLowerCase() === 'snoozed'

    return (
      <div className="relative">
        <button
          onClick={() => setActiveDropdown(activeDropdown === reminderId ? null : reminderId)}
          className="p-2 text-gray-400 hover:text-gray-300 hover:bg-gray-700/50 rounded-lg transition-colors"
        >
          <MoreVertical size={16} />
        </button>

        {activeDropdown === reminderId && (
          <>
            {/* Backdrop */}
            <div 
              className="fixed inset-0 z-10" 
              onClick={() => setActiveDropdown(null)}
            />
            
            {/* Menu */}
            <div className="absolute right-0 top-full mt-1 w-48 card-bg theme-transition border border-gray-600 rounded-lg shadow-lg z-20">
              <div className="py-1">
                {/* Edit Reminder */}
                <button
                  onClick={() => handleEditReminder(reminder)}
                  className="w-full px-4 py-2 text-left text-sm text-secondary hover:bg-gray-700/50 flex items-center space-x-2 transition-colors"
                >
                  <Edit size={16} />
                  <span>Edit Reminder</span>
                </button>

                {/* Complete/Uncomplete Reminder */}
                {!isCompleted ? (
                  <button
                    onClick={() => handleCompleteReminder(reminderId)}
                    className="w-full px-4 py-2 text-left text-sm text-green-400 hover:bg-green-500/20 flex items-center space-x-2 transition-colors"
                  >
                    <CheckCircle size={16} />
                    <span>Mark Complete</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      // Reactivate reminder
                      setReminders(prev => prev.map(r => 
                        getReminderId(r) === reminderId 
                          ? { ...r, status: 'active' } 
                          : r
                      ))
                      setActiveDropdown(null)
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-orange-400 hover:bg-orange-500/20 flex items-center space-x-2 transition-colors"
                  >
                    <Play size={16} />
                    <span>Reactivate</span>
                  </button>
                )}

                {/* Snooze Reminder */}
                {!isCompleted && (
                  <button
                    onClick={() => handleSnoozeReminder(reminderId)}
                    className="w-full px-4 py-2 text-left text-sm text-blue-400 hover:bg-blue-500/20 flex items-center space-x-2 transition-colors"
                  >
                    <Clock size={16} />
                    <span>{isSnoozed ? 'Snooze Again' : 'Snooze'}</span>
                  </button>
                )}

                {/* Divider */}
                <div className="border-t border-gray-600 my-1" />

                {/* Delete Reminder */}
                <button
                  onClick={() => handleDeleteReminder(reminderId)}
                  className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-red-500/20 flex items-center space-x-2 transition-colors"
                >
                  <Trash2 size={16} />
                  <span>Delete Reminder</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    )
  }

  const totalPages = Math.ceil(totalReminders / remindersPerPage)
  const stats = getStatsData()

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (activeDropdown && !event.target.closest('.relative')) {
        setActiveDropdown(null)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [activeDropdown])

  // Initial load effect - fetch without filters first
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      console.log('Initial load - fetching all reminders'); // Debug log
      fetchReminders(1, remindersPerPage, '', 'all', 'all')
    } else {
      console.log('No token found, skipping reminders fetch');
      setReminders([]);
    }
  }, []) // Only run on mount

  // Filter change effect
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token && (currentPage !== 1 || searchTerm || filterStatus !== 'all' || filterPriority !== 'all')) {
      console.log('Fetching reminders with filters:', { currentPage, searchTerm, filterStatus, filterPriority }); // Debug log
      fetchReminders(currentPage, remindersPerPage, searchTerm, filterStatus, filterPriority)
    }
  }, [currentPage, searchTerm, filterStatus, filterPriority])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-primary theme-transition mb-2">Reminders</h1>
          <p className="text-muted theme-transition">Manage all your reminders and notifications</p>
        </div>
        <button 
          onClick={handleAddReminder}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2 transition-colors"
        >
          <Plus size={16} />
          <span>Add Reminder</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card-bg theme-transition rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted theme-transition text-sm">Total</p>
              <p className="text-2xl font-semibold text-primary theme-transition">{stats.total}</p>
            </div>
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <Bell className="w-6 h-6 text-purple-400" />
            </div>
          </div>
        </div>

        <div className="card-bg theme-transition rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted theme-transition text-sm">Pending</p>
              <p className="text-2xl font-semibold text-primary theme-transition">{stats.pending}</p>
            </div>
            <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-orange-400" />
            </div>
          </div>
        </div>

        <div className="card-bg theme-transition rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted theme-transition text-sm">Completed</p>
              <p className="text-2xl font-semibold text-primary theme-transition">{stats.completed}</p>
            </div>
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
          </div>
        </div>

        <div className="card-bg theme-transition rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted theme-transition text-sm">Overdue</p>
              <p className="text-2xl font-semibold text-primary theme-transition">{stats.overdue}</p>
            </div>
            <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="card-bg theme-transition rounded-lg p-6">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted theme-transition" size={20} />
            <input
              type="text"
              placeholder="Search reminders..."
              value={searchTerm}
              onChange={handleSearch}
              className="w-full pl-10 pr-4 py-2 input-bg theme-transition rounded-lg text-primary placeholder-muted focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          {/* Filters */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter size={20} className="text-muted theme-transition" />
              <select
                value={filterStatus}
                onChange={(e) => handleStatusFilter(e.target.value)}
                className="input-bg theme-transition rounded-lg px-3 py-2 text-primary focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="snoozed">Snoozed</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>

            <select
              value={filterPriority}
              onChange={(e) => handlePriorityFilter(e.target.value)}
              className="input-bg theme-transition rounded-lg px-3 py-2 text-primary focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">All Priority</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reminders List */}
      <div className="card-bg theme-transition rounded-lg p-6">
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="flex items-center space-x-4 p-4 hover-bg theme-transition rounded-lg">
                  <div className="skeleton-bg h-12 w-12 rounded-lg"></div>
                  <div className="flex-1">
                    <div className="skeleton-bg h-4 w-32 rounded mb-2"></div>
                    <div className="skeleton-bg h-3 w-48 rounded"></div>
                  </div>
                  <div className="skeleton-bg h-4 w-16 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {reminders.length > 0 ? (
              <div className="space-y-4">
                {reminders.map((reminder) => (
                  <div key={getReminderId(reminder)} className="flex items-center space-x-4 p-4 hover-bg theme-transition rounded-lg">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getCategoryColor(reminder.type || reminder.category)}`}>
                      {getStatusIcon(reminder.status)}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="text-primary theme-transition font-medium">{reminder.title || reminder.name}</h4>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(reminder.priority)}`}>
                          {reminder.priority || 'medium'}
                        </span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getCategoryColor(reminder.type || reminder.category)}`}>
                          {reminder.type || reminder.category || 'general'}
                        </span>
                      </div>
                      <p className="text-secondary theme-transition text-sm mb-2">{reminder.description}</p>
                      <div className="flex items-center space-x-4 text-xs text-muted theme-transition">
                        <span>Created: {reminder.createdAt ? new Date(reminder.createdAt).toLocaleDateString() : 'N/A'}</span>
                        <span>Due: {reminder.date} {reminder.time && `at ${reminder.time}`}</span>
                        {reminder.snoozeUntil && (
                          <span className="text-blue-400">Snoozed until: {new Date(reminder.snoozeUntil).toLocaleString()}</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-primary theme-transition font-medium mb-1">
                        {reminder.time || 'No time set'}
                      </div>
                      <div className="text-secondary theme-transition text-sm mb-2">
                        {reminder.date ? new Date(reminder.date).toLocaleDateString() : 'No date set'}
                      </div>
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(reminder.status)}`}>
                        {reminder.status || 'active'}
                      </span>
                    </div>
                    
                    {/* Action Dropdown */}
                    <ReminderActions reminder={reminder} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-secondary theme-transition text-lg">No reminders found</p>
                <p className="text-muted theme-transition text-sm mt-2">
                  {searchTerm || filterStatus !== 'all' || filterPriority !== 'all' 
                    ? 'Try adjusting your search or filter criteria' 
                    : 'Create your first reminder to get started'
                  }
                </p>
                {!searchTerm && filterStatus === 'all' && filterPriority === 'all' && (
                  <button 
                    onClick={handleAddReminder}
                    className="mt-4 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    Add Your First Reminder
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between card-bg theme-transition rounded-lg p-4">
          <div className="text-muted theme-transition text-sm">
            Showing {((currentPage - 1) * remindersPerPage) + 1} to {Math.min(currentPage * remindersPerPage, totalReminders)} of {totalReminders} reminders
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1 rounded hover-bg text-secondary hover:text-primary theme-transition disabled:opacity-50 disabled:cursor-not-allowed"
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
                    : 'hover-bg text-secondary hover:text-primary'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-1 rounded hover-bg text-secondary hover:text-primary theme-transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Reminder Modal */}
      <ReminderModal
        isOpen={showReminderModal}
        onClose={handleCloseReminderModal}
        onReminderCreated={handleReminderCreated}
        onReminderUpdated={handleReminderUpdated}
        reminder={editingReminder}
        selectedDate={new Date().toISOString().split('T')[0]}
      />
    </div>
  )
}

export default RemindersPage