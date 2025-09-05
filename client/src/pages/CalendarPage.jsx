import { useState, useEffect } from 'react'
import { Plus, ChevronLeft, ChevronRight, MoreVertical, Edit, Trash2, CheckCircle, Play, Pause, UserCheck, UserX, Bell, Filter } from 'lucide-react'
import Calendar from '../components/Calendar/Calendar'
import TodayMeetings from '../components/TodayMeetings/TodayMeetings'
import MeetingModal from '../components/MeetingModal'
import ReminderModal from '../components/ReminderModal'
import apiService from '../services/api'

const CalendarPage = () => {
  const [selectedDate, setSelectedDate] = useState(new Date().getDate())
  const [currentDate, setCurrentDate] = useState(new Date())
  const [meetings, setMeetings] = useState([])
  const [reminders, setReminders] = useState([])
  const [loading, setLoading] = useState(false)
  const [activeMeetingDropdown, setActiveMeetingDropdown] = useState(null)
  const [showMeetingModal, setShowMeetingModal] = useState(false)
  const [showReminderModal, setShowReminderModal] = useState(false)
  const [editingMeeting, setEditingMeeting] = useState(null)
  const [editingReminder, setEditingReminder] = useState(null)
  const [users, setUsers] = useState([])
  const [viewFilter, setViewFilter] = useState('all') // 'all', 'meetings', 'reminders'

  // Helper function to get meeting ID
  const getMeetingId = (meeting) => meeting.id || meeting._id

  // Fetch meetings and reminders for selected date
  const fetchCalendarData = async (date) => {
    setLoading(true)
    try {
      const params = { date }
      console.log('Fetching calendar data with params:', params) // Debug log
      
      // Fetch both meetings and reminders in parallel
      const [meetingsResponse, remindersResponse] = await Promise.all([
        apiService.getMeetings(params),
        apiService.getReminders(params)
      ])
      
      console.log('Meetings response:', meetingsResponse) // Debug log
      console.log('Reminders response:', remindersResponse) // Debug log
      
      if (meetingsResponse.data) {
        const allMeetings = meetingsResponse.data.meetings || []
        const today = new Date().toISOString().split('T')[0]
        
        // Sort meetings: today's meetings first, then others in chronological order
        const sortedMeetings = allMeetings.sort((a, b) => {
          const aIsToday = a.date === today
          const bIsToday = b.date === today
          
          // If one is today and other is not, today comes first
          if (aIsToday && !bIsToday) return -1
          if (!aIsToday && bIsToday) return 1
          
          // If both are today or both are not today, sort by time
          if (a.startTime && b.startTime) {
            return a.startTime.localeCompare(b.startTime)
          }
          
          // If no time, sort by date
          return new Date(a.date) - new Date(b.date)
        })
        
        setMeetings(sortedMeetings)
        console.log('Meetings set with IDs:', sortedMeetings.map(m => ({ id: m.id, _id: m._id, title: m.title }))) // Debug log
      } else {
        console.error('Failed to fetch meetings:', meetingsResponse.message)
        setMeetings([])
      }

      if (remindersResponse.data) {
        const allReminders = remindersResponse.data.reminders || []
        const today = new Date().toISOString().split('T')[0]
        
        // Sort reminders: today's reminders first, then others in chronological order
        const sortedReminders = allReminders.sort((a, b) => {
          const aIsToday = a.date === today
          const bIsToday = b.date === today
          
          // If one is today and other is not, today comes first
          if (aIsToday && !bIsToday) return -1
          if (!aIsToday && bIsToday) return 1
          
          // If both are today or both are not today, sort by time
          if (a.time && b.time) {
            return a.time.localeCompare(b.time)
          }
          
          // If no time, sort by date
          return new Date(a.date) - new Date(b.date)
        })
        
        setReminders(sortedReminders)
        console.log('Reminders set:', sortedReminders) // Debug log
      } else {
        console.error('Failed to fetch reminders:', remindersResponse.message)
        setReminders([])
      }
    } catch (error) {
      console.error('Error fetching calendar data:', error)
      setMeetings([])
      setReminders([])
    } finally {
      setLoading(false)
    }
  }

  const handleDateSelect = (day) => {
    setSelectedDate(day)
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
    fetchCalendarData(newDate.toISOString().split('T')[0])
  }

  const handleAddMeeting = () => {
    setEditingMeeting(null)
    setShowMeetingModal(true)
  }

  const handleAddReminder = () => {
    setEditingReminder(null)
    setShowReminderModal(true)
  }

  // Meeting action handlers
  const handleEditMeeting = (meeting) => {
    setEditingMeeting(meeting)
    setShowMeetingModal(true)
    setActiveMeetingDropdown(null)
  }

  const handleDeleteMeeting = async (meetingId) => {
    if (!window.confirm('Are you sure you want to delete this meeting?')) {
      return
    }

    try {
      console.log('Attempting to delete meeting with ID:', meetingId) // Debug log
      const response = await apiService.deleteMeeting(meetingId)
      if (response.success) {
        setMeetings(prev => prev.filter(meeting => getMeetingId(meeting) !== meetingId))
        console.log('Meeting deleted successfully')
      } else {
        console.error('Failed to delete meeting:', response.message)
        alert(`Failed to delete meeting: ${response.message}`)
      }
    } catch (error) {
      console.error('Error deleting meeting:', error)
      if (error.message.includes('Meeting not found')) {
        alert('Meeting not found. It may have already been deleted.')
        // Remove from local state anyway
        setMeetings(prev => prev.filter(meeting => getMeetingId(meeting) !== meetingId))
      } else if (error.message.includes('not the organizer')) {
        alert('You can only delete meetings that you created.')
      } else {
        alert('Failed to delete meeting. Please try again.')
      }
    } finally {
      setActiveMeetingDropdown(null)
    }
  }

  const handleMeetingStatusChange = async (meetingId, newStatus) => {
    try {
      console.log('Updating meeting status:', meetingId, newStatus) // Debug log
      const response = await apiService.updateMeetingStatus(meetingId, newStatus)
      if (response.success) {
        setMeetings(prev => prev.map(meeting => 
          getMeetingId(meeting) === meetingId ? { ...meeting, status: newStatus } : meeting
        ))
        console.log('Meeting status updated successfully')
      } else {
        console.error('Failed to update meeting status:', response.message)
        alert(`Failed to update meeting status: ${response.message}`)
      }
    } catch (error) {
      console.error('Error updating meeting status:', error)
      if (error.message.includes('Meeting not found')) {
        alert('Meeting not found. Please refresh the page.')
      } else {
        alert('Failed to update meeting status. Please try again.')
      }
    } finally {
      setActiveMeetingDropdown(null)
    }
  }

  const handleMeetingResponse = async (meetingId, response) => {
    try {
      console.log('Responding to meeting:', meetingId, response) // Debug log
      const apiResponse = await apiService.respondToMeeting(meetingId, response)
      if (apiResponse.success) {
        setMeetings(prev => prev.map(meeting => 
          getMeetingId(meeting) === meetingId ? { ...meeting, userResponse: response } : meeting
        ))
        console.log('Meeting response updated successfully')
      } else {
        console.error('Failed to respond to meeting:', apiResponse.message)
        alert(`Failed to respond to meeting: ${apiResponse.message}`)
      }
    } catch (error) {
      console.error('Error responding to meeting:', error)
      if (error.message.includes('Meeting not found')) {
        alert('Meeting not found. Please refresh the page.')
      } else {
        alert('Failed to respond to meeting. Please try again.')
      }
    } finally {
      setActiveMeetingDropdown(null)
    }
  }

  // Fetch users for meeting assignment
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

  const handleMeetingCreated = (newMeeting) => {
    setMeetings(prev => {
      const updatedMeetings = [newMeeting, ...prev]
      const today = new Date().toISOString().split('T')[0]
      
      // Sort meetings: today's meetings first, then others in chronological order
      return updatedMeetings.sort((a, b) => {
        const aIsToday = a.date === today
        const bIsToday = b.date === today
        
        // If one is today and other is not, today comes first
        if (aIsToday && !bIsToday) return -1
        if (!aIsToday && bIsToday) return 1
        
        // If both are today or both are not today, sort by time
        if (a.startTime && b.startTime) {
          return a.startTime.localeCompare(b.startTime)
        }
        
        // If no time, sort by date
        return new Date(a.date) - new Date(b.date)
      })
    })
  }

  const handleMeetingUpdated = (updatedMeeting) => {
    setMeetings(prev => {
      const updatedMeetings = prev.map(meeting => 
        getMeetingId(meeting) === getMeetingId(updatedMeeting) ? updatedMeeting : meeting
      )
      const today = new Date().toISOString().split('T')[0]
      
      // Sort meetings: today's meetings first, then others in chronological order
      return updatedMeetings.sort((a, b) => {
        const aIsToday = a.date === today
        const bIsToday = b.date === today
        
        // If one is today and other is not, today comes first
        if (aIsToday && !bIsToday) return -1
        if (!aIsToday && bIsToday) return 1
        
        // If both are today or both are not today, sort by time
        if (a.startTime && b.startTime) {
          return a.startTime.localeCompare(b.startTime)
        }
        
        // If no time, sort by date
        return new Date(a.date) - new Date(b.date)
      })
    })
  }

  const handleCloseMeetingModal = () => {
    setShowMeetingModal(false)
    setEditingMeeting(null)
  }

  const handleCloseReminderModal = () => {
    setShowReminderModal(false)
    setEditingReminder(null)
  }

  const handleReminderCreated = (newReminder) => {
    setReminders(prev => {
      const updatedReminders = [newReminder, ...prev]
      const today = new Date().toISOString().split('T')[0]
      
      // Sort reminders: today's reminders first, then others in chronological order
      return updatedReminders.sort((a, b) => {
        const aIsToday = a.date === today
        const bIsToday = b.date === today
        
        if (aIsToday && !bIsToday) return -1
        if (!aIsToday && bIsToday) return 1
        
        if (a.time && b.time) {
          return a.time.localeCompare(b.time)
        }
        
        return new Date(a.date) - new Date(b.date)
      })
    })
  }

  const handleReminderUpdated = (updatedReminder) => {
    setReminders(prev => {
      const updatedReminders = prev.map(reminder => 
        (reminder.id || reminder._id) === (updatedReminder.id || updatedReminder._id) ? updatedReminder : reminder
      )
      const today = new Date().toISOString().split('T')[0]
      
      return updatedReminders.sort((a, b) => {
        const aIsToday = a.date === today
        const bIsToday = b.date === today
        
        if (aIsToday && !bIsToday) return -1
        if (!aIsToday && bIsToday) return 1
        
        if (a.time && b.time) {
          return a.time.localeCompare(b.time)
        }
        
        return new Date(a.date) - new Date(b.date)
      })
    })
  }

  // Get filtered items for display
  const getFilteredItems = () => {
    let items = []
    
    if (viewFilter === 'all' || viewFilter === 'meetings') {
      items = [...items, ...meetings.map(m => ({ ...m, type: 'meeting' }))]
    }
    
    if (viewFilter === 'all' || viewFilter === 'reminders') {
      items = [...items, ...reminders.map(r => ({ ...r, type: 'reminder' }))]
    }
    
    // Sort by time, then by type
    return items.sort((a, b) => {
      const aTime = a.startTime || a.time || '00:00'
      const bTime = b.startTime || b.time || '00:00'
      
      if (aTime !== bTime) {
        return aTime.localeCompare(bTime)
      }
      
      // If times are equal, meetings come before reminders
      if (a.type !== b.type) {
        return a.type === 'meeting' ? -1 : 1
      }
      
      return 0
    })
  }

  const formatSelectedDate = () => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), selectedDate)
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  }

  const getTodayMeetingsCount = () => {
    return meetings.length
  }

  const getTodayRemindersCount = () => {
    return reminders.length
  }

  const getUpcomingMeetings = () => {
    return meetings.filter(meeting => meeting.status === 'upcoming' || meeting.status === 'scheduled')
  }

  // Meeting Actions Component
  const MeetingActions = ({ meeting }) => {
    const today = new Date().toISOString().split('T')[0]
    const isToday = meeting.date === today

    return (
      <div className="relative meeting-actions">
        <button
          onClick={() => setActiveMeetingDropdown(
            activeMeetingDropdown === getMeetingId(meeting) ? null : getMeetingId(meeting)
          )}
          className="p-2 text-gray-400 hover:text-gray-300 hover:bg-gray-700/50 rounded-lg transition-colors"
        >
          <MoreVertical size={16} />
        </button>

        {activeMeetingDropdown === getMeetingId(meeting) && (
          <>
            {/* Backdrop */}
            <div 
              className="fixed inset-0 z-10" 
              onClick={() => setActiveMeetingDropdown(null)}
            />
            
            {/* Menu */}
            <div className="absolute right-0 top-full mt-1 w-48 card-bg theme-transition border border-gray-600 rounded-lg shadow-lg z-20">
              <div className="py-1">
                {/* Edit Meeting */}
                <button
                  onClick={() => handleEditMeeting(meeting)}
                  className="w-full px-4 py-2 text-left text-sm text-secondary hover:bg-gray-700/50 flex items-center space-x-2 transition-colors"
                >
                  <Edit size={16} />
                  <span>Edit Meeting</span>
                </button>

                {/* Status Actions */}
                {meeting.status !== 'completed' && isToday && (
                  <button
                    onClick={() => handleMeetingStatusChange(getMeetingId(meeting), 'completed')}
                    className="w-full px-4 py-2 text-left text-sm text-green-400 hover:bg-green-500/20 flex items-center space-x-2 transition-colors"
                  >
                    <CheckCircle size={16} />
                    <span>Mark Complete</span>
                  </button>
                )}

                {meeting.status === 'scheduled' && isToday && (
                  <button
                    onClick={() => handleMeetingStatusChange(getMeetingId(meeting), 'ongoing')}
                    className="w-full px-4 py-2 text-left text-sm text-blue-400 hover:bg-blue-500/20 flex items-center space-x-2 transition-colors"
                  >
                    <Play size={16} />
                    <span>Start Meeting</span>
                  </button>
                )}

                {meeting.status === 'ongoing' && (
                  <button
                    onClick={() => handleMeetingStatusChange(getMeetingId(meeting), 'completed')}
                    className="w-full px-4 py-2 text-left text-sm text-orange-400 hover:bg-orange-500/20 flex items-center space-x-2 transition-colors"
                  >
                    <Pause size={16} />
                    <span>End Meeting</span>
                  </button>
                )}

                {/* Response Actions */}
                {meeting.status === 'scheduled' && !meeting.userResponse && (
                  <>
                    <button
                      onClick={() => handleMeetingResponse(getMeetingId(meeting), 'accepted')}
                      className="w-full px-4 py-2 text-left text-sm text-green-400 hover:bg-green-500/20 flex items-center space-x-2 transition-colors"
                    >
                      <UserCheck size={16} />
                      <span>Accept</span>
                    </button>
                    <button
                      onClick={() => handleMeetingResponse(getMeetingId(meeting), 'declined')}
                      className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-red-500/20 flex items-center space-x-2 transition-colors"
                    >
                      <UserX size={16} />
                      <span>Decline</span>
                    </button>
                  </>
                )}

                {/* Divider */}
                <div className="border-t border-gray-600 my-1" />

                {/* Delete Meeting */}
                <button
                  onClick={() => handleDeleteMeeting(getMeetingId(meeting))}
                  className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-red-500/20 flex items-center space-x-2 transition-colors"
                >
                  <Trash2 size={16} />
                  <span>Delete Meeting</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    )
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (activeMeetingDropdown && !event.target.closest('.meeting-actions')) {
        setActiveMeetingDropdown(null)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [activeMeetingDropdown])

  useEffect(() => {
    // Fetch calendar data for today on component mount
    const today = new Date()
    fetchCalendarData(today.toISOString().split('T')[0])
    fetchUsers()
  }, [])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-primary theme-transition mb-2">Calendar</h1>
          <p className="text-muted theme-transition">Manage your meetings, reminders and schedule</p>
        </div>
        <div className="flex items-center space-x-2">
          <button 
            onClick={handleAddReminder}
            className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2 transition-colors"
          >
            <Bell size={16} />
            <span>Add Reminder</span>
          </button>
          <button 
            onClick={handleAddMeeting}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2 transition-colors"
          >
            <Plus size={16} />
            <span>Add Meeting</span>
          </button>
        </div>
      </div>

      {/* Calendar Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card-bg theme-transition rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted theme-transition text-sm">Today's Meetings</p>
              <p className="text-2xl font-semibold text-primary theme-transition">{getTodayMeetingsCount()}</p>
            </div>
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <div className="w-6 h-6 bg-blue-500 rounded"></div>
            </div>
          </div>
        </div>

        <div className="card-bg theme-transition rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted theme-transition text-sm">Today's Reminders</p>
              <p className="text-2xl font-semibold text-primary theme-transition">{getTodayRemindersCount()}</p>
            </div>
            <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center">
              <div className="w-6 h-6 bg-orange-500 rounded"></div>
            </div>
          </div>
        </div>

        <div className="card-bg theme-transition rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted theme-transition text-sm">Upcoming</p>
              <p className="text-2xl font-semibold text-primary theme-transition">{getUpcomingMeetings().length}</p>
            </div>
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
              <div className="w-6 h-6 bg-green-500 rounded"></div>
            </div>
          </div>
        </div>

        <div className="card-bg theme-transition rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted theme-transition text-sm">Selected Date</p>
              <p className="text-lg font-semibold text-primary theme-transition">{selectedDate}</p>
              <p className="text-xs text-muted theme-transition">{formatSelectedDate()}</p>
            </div>
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <div className="w-6 h-6 bg-purple-500 rounded"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Calendar Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Component */}
        <div className="lg:col-span-2">
          <Calendar 
            selectedDate={selectedDate} 
            onDateSelect={handleDateSelect}
          />
        </div>

        {/* Today's Meetings */}
        <div className="lg:col-span-1">
          <TodayMeetings 
            selectedDate={selectedDate}
          />
        </div>
      </div>

      {/* Detailed Calendar Items List */}
      <div className="card-bg theme-transition rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-primary theme-transition font-semibold text-lg">
            Schedule for {formatSelectedDate()}
          </h3>
          <div className="flex items-center space-x-2">
            {/* Filter Buttons */}
            <div className="flex items-center space-x-1 bg-gray-700/50 rounded-lg p-1">
              <button
                onClick={() => setViewFilter('all')}
                className={`px-3 py-1 text-sm font-medium rounded transition-colors ${
                  viewFilter === 'all' 
                    ? 'bg-purple-600 text-white' 
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setViewFilter('meetings')}
                className={`px-3 py-1 text-sm font-medium rounded transition-colors ${
                  viewFilter === 'meetings' 
                    ? 'bg-purple-600 text-white' 
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                Meetings
              </button>
              <button
                onClick={() => setViewFilter('reminders')}
                className={`px-3 py-1 text-sm font-medium rounded transition-colors ${
                  viewFilter === 'reminders' 
                    ? 'bg-purple-600 text-white' 
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                Reminders
              </button>
            </div>
            
            <div className="flex items-center space-x-2">
              <button className="text-muted hover:text-primary theme-transition">
                <ChevronLeft size={20} />
              </button>
              <button className="text-muted hover:text-primary theme-transition">
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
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
            {getFilteredItems().length > 0 ? (
              <div className="space-y-4">
                {getFilteredItems().map((item) => {
                  const today = new Date().toISOString().split('T')[0]
                  const isToday = item.date === today
                  const itemId = item.id || item._id
                  
                  return (
                    <div key={`${item.type}-${itemId}`} className={`flex items-center space-x-4 p-4 hover-bg theme-transition rounded-lg border-l-4 ${
                      item.type === 'meeting' 
                        ? (isToday ? 'border-purple-500 bg-purple-500/5' : 'border-purple-400')
                        : (isToday ? 'border-orange-500 bg-orange-500/5' : 'border-orange-400')
                    }`}>
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                        item.type === 'meeting' 
                          ? (item.type === 'presentation' ? 'bg-purple-500/20' : 'bg-blue-500/20')
                          : 'bg-orange-500/20'
                      }`}>
                        <div className={`w-6 h-6 rounded ${
                          item.type === 'meeting' 
                            ? (item.type === 'presentation' ? 'bg-purple-500' : 'bg-blue-500')
                            : 'bg-orange-500'
                        }`}></div>
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="text-primary theme-transition font-medium">{item.title}</h4>
                          <span className={`px-2 py-1 text-xs font-medium rounded ${
                            item.type === 'meeting' 
                              ? 'bg-purple-500/20 text-purple-400' 
                              : 'bg-orange-500/20 text-orange-400'
                          }`}>
                            {item.type === 'meeting' ? 'Meeting' : 'Reminder'}
                          </span>
                          {isToday && (
                            <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs font-medium rounded">
                              Today
                            </span>
                          )}
                        </div>
                        <p className="text-secondary theme-transition text-sm mb-1">{item.description}</p>
                        <div className="flex items-center space-x-4 text-xs text-muted theme-transition">
                          {item.type === 'meeting' ? (
                            <>
                              <span>Duration: {item.duration || 'N/A'} min</span>
                              <span>Attendees: {item.attendees?.length || 0}</span>
                            </>
                          ) : (
                            <>
                              <span>Priority: {item.priority || 'medium'}</span>
                              <span>Type: {item.type || 'general'}</span>
                            </>
                          )}
                          {!isToday && (
                            <span>Date: {new Date(item.date).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="text-primary theme-transition font-medium">
                          {item.type === 'meeting' ? item.startTime : item.time}
                        </div>
                        {item.type === 'meeting' && item.endTime && (
                          <div className="text-secondary theme-transition text-sm">{item.endTime}</div>
                        )}
                        <span className={`inline-block px-2 py-1 rounded text-xs font-medium mt-1 ${
                          item.type === 'meeting' 
                            ? (item.status === 'scheduled' ? 'bg-orange-500/20 text-orange-400' :
                               item.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                               item.status === 'ongoing' ? 'bg-blue-500/20 text-blue-400' :
                               'bg-gray-500/20 text-gray-400')
                            : (item.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                               item.priority === 'urgent' ? 'bg-red-500/20 text-red-400' :
                               item.priority === 'high' ? 'bg-orange-500/20 text-orange-400' :
                               'bg-gray-500/20 text-gray-400')
                        }`}>
                          {item.type === 'meeting' ? item.status : (item.status || item.priority)}
                        </span>
                        {item.type === 'meeting' && item.userResponse && (
                          <div className={`text-xs mt-1 ${
                            item.userResponse === 'accepted' ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {item.userResponse}
                          </div>
                        )}
                      </div>
                      
                      {/* Actions */}
                      {item.type === 'meeting' ? (
                        <MeetingActions meeting={item} />
                      ) : (
                        <div className="relative">
                          <button
                            onClick={() => setActiveMeetingDropdown(
                              activeMeetingDropdown === `reminder-${itemId}` ? null : `reminder-${itemId}`
                            )}
                            className="p-2 text-gray-400 hover:text-gray-300 hover:bg-gray-700/50 rounded-lg transition-colors"
                          >
                            <MoreVertical size={16} />
                          </button>

                          {activeMeetingDropdown === `reminder-${itemId}` && (
                            <>
                              <div 
                                className="fixed inset-0 z-10" 
                                onClick={() => setActiveMeetingDropdown(null)}
                              />
                              <div className="absolute right-0 top-full mt-1 w-48 card-bg theme-transition border border-gray-600 rounded-lg shadow-lg z-20">
                                <div className="py-1">
                                  <button
                                    onClick={() => {
                                      setEditingReminder(item)
                                      setShowReminderModal(true)
                                      setActiveMeetingDropdown(null)
                                    }}
                                    className="w-full px-4 py-2 text-left text-sm text-secondary hover:bg-gray-700/50 flex items-center space-x-2 transition-colors"
                                  >
                                    <Edit size={16} />
                                    <span>Edit Reminder</span>
                                  </button>
                                  <button
                                    onClick={async () => {
                                      try {
                                        await apiService.completeReminder(itemId)
                                        setReminders(prev => prev.filter(r => (r.id || r._id) !== itemId))
                                        setActiveMeetingDropdown(null)
                                      } catch (error) {
                                        console.error('Error completing reminder:', error)
                                      }
                                    }}
                                    className="w-full px-4 py-2 text-left text-sm text-green-400 hover:bg-green-500/20 flex items-center space-x-2 transition-colors"
                                  >
                                    <CheckCircle size={16} />
                                    <span>Mark Complete</span>
                                  </button>
                                  <div className="border-t border-gray-600 my-1" />
                                  <button
                                    onClick={async () => {
                                      if (window.confirm('Are you sure you want to delete this reminder?')) {
                                        try {
                                          await apiService.deleteReminder(itemId)
                                          setReminders(prev => prev.filter(r => (r.id || r._id) !== itemId))
                                          setActiveMeetingDropdown(null)
                                        } catch (error) {
                                          console.error('Error deleting reminder:', error)
                                        }
                                      }
                                    }}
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
                      )}
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-secondary theme-transition text-lg">
                  {viewFilter === 'meetings' ? 'No meetings scheduled' :
                   viewFilter === 'reminders' ? 'No reminders set' :
                   'No meetings or reminders scheduled'}
                </p>
                <p className="text-muted theme-transition text-sm mt-2">
                  {viewFilter === 'meetings' ? 'Add a meeting to get started' :
                   viewFilter === 'reminders' ? 'Add a reminder to get started' :
                   'Add a meeting or reminder to get started'}
                </p>
                <div className="flex items-center justify-center space-x-2 mt-4">
                  {(viewFilter === 'all' || viewFilter === 'reminders') && (
                    <button 
                      onClick={handleAddReminder}
                      className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      Add Reminder
                    </button>
                  )}
                  {(viewFilter === 'all' || viewFilter === 'meetings') && (
                    <button 
                      onClick={handleAddMeeting}
                      className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      Add Meeting
                    </button>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Meeting Modal */}
      <MeetingModal
        isOpen={showMeetingModal}
        onClose={handleCloseMeetingModal}
        onMeetingCreated={handleMeetingCreated}
        onMeetingUpdated={handleMeetingUpdated}
        meeting={editingMeeting}
        users={users}
        selectedDate={new Date(currentDate.getFullYear(), currentDate.getMonth(), selectedDate).toISOString().split('T')[0]}
      />

      {/* Reminder Modal */}
      <ReminderModal
        isOpen={showReminderModal}
        onClose={handleCloseReminderModal}
        onReminderCreated={handleReminderCreated}
        onReminderUpdated={handleReminderUpdated}
        reminder={editingReminder}
        selectedDate={new Date(currentDate.getFullYear(), currentDate.getMonth(), selectedDate).toISOString().split('T')[0]}
      />
    </div>
  )
}

export default CalendarPage