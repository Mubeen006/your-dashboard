import { useState, useEffect } from 'react'
import { Plus, Bell, Filter, X } from 'lucide-react'
import MeetingModal from '../MeetingModal'
import ReminderModal from '../ReminderModal'
import apiService from '../../services/api'

const TodayMeetings = ({ selectedDate }) => {
  const [meetings, setMeetings] = useState([])
  const [reminders, setReminders] = useState([])
  const [loading, setLoading] = useState(false)
  const [showMeetingModal, setShowMeetingModal] = useState(false)
  const [showReminderModal, setShowReminderModal] = useState(false)
  const [users, setUsers] = useState([])
  const [activeFilter, setActiveFilter] = useState('all') // 'all', 'meetings', 'reminders'
  const [showFilters, setShowFilters] = useState(false)

  // Fetch today's meetings and reminders
  const fetchTodayData = async () => {
    setLoading(true)
    try {
      console.log('Fetching today\'s meetings and reminders...'); // Debug log
      const today = new Date().toISOString().split('T')[0]
      
      // Fetch both meetings and reminders in parallel
      const [meetingsResponse, remindersResponse] = await Promise.all([
        apiService.getMeetings({ date: today }),
        apiService.getReminders({ date: today })
      ])
      
      console.log('Today meetings response:', meetingsResponse); // Debug log
      console.log('Today reminders response:', remindersResponse); // Debug log
      
      let todayMeetings = []
      let todayReminders = []
      
      if (meetingsResponse && meetingsResponse.data) {
        todayMeetings = meetingsResponse.data.meetings || []
      }
      
      if (remindersResponse && remindersResponse.data) {
        todayReminders = remindersResponse.data.reminders || []
      }
      
      // Format meetings for display
      const formattedMeetings = todayMeetings.map(meeting => ({
        id: meeting.id || meeting._id,
        title: meeting.title,
        subtitle: meeting.type || 'Meeting',
        time: meeting.startTime ? meeting.startTime.split(':').slice(0, 2).join(':') : '00:00',
        period: meeting.startTime && parseInt(meeting.startTime.split(':')[0]) >= 12 ? 'PM' : 'AM',
        status: getTimeStatus(meeting.startTime),
        date: meeting.date,
        type: 'meeting',
        isToday: true
      }))
      
      // Format reminders for display
      const formattedReminders = todayReminders.map(reminder => ({
        id: reminder.id || reminder._id,
        title: reminder.title,
        subtitle: reminder.type || 'Reminder',
        time: reminder.time ? reminder.time.split(':').slice(0, 2).join(':') : '00:00',
        period: reminder.time && parseInt(reminder.time.split(':')[0]) >= 12 ? 'PM' : 'AM',
        status: getReminderStatus(reminder.time, reminder.priority),
        date: reminder.date,
        type: 'reminder',
        priority: reminder.priority,
        isToday: true
      }))
      
      setMeetings(formattedMeetings)
      setReminders(formattedReminders)
      console.log('Today\'s data fetched:', { meetings: formattedMeetings, reminders: formattedReminders })
    } catch (error) {
      console.error('Error fetching today\'s data:', error)
      setMeetings([])
      setReminders([])
    } finally {
      setLoading(false)
    }
  }

  // Helper function to determine if meeting is happening soon
  const getTimeStatus = (meetingTime) => {
    if (!meetingTime) return null
    const now = new Date()
    const [hours, minutes] = meetingTime.split(':').map(Number)
    const meetingDateTime = new Date()
    meetingDateTime.setHours(hours, minutes, 0, 0)
    
    const timeDiff = meetingDateTime.getTime() - now.getTime()
    const minutesDiff = Math.floor(timeDiff / (1000 * 60))
    
    if (minutesDiff > 0 && minutesDiff <= 30) {
      return `${minutesDiff} min left`
    } else if (minutesDiff <= 0 && minutesDiff >= -60) {
      return 'Ongoing'
    }
    return null
  }

  // Helper function to determine reminder status
  const getReminderStatus = (reminderTime, priority) => {
    if (!reminderTime) return priority ? `${priority} priority` : null
    const now = new Date()
    const [hours, minutes] = reminderTime.split(':').map(Number)
    const reminderDateTime = new Date()
    reminderDateTime.setHours(hours, minutes, 0, 0)
    
    const timeDiff = reminderDateTime.getTime() - now.getTime()
    const minutesDiff = Math.floor(timeDiff / (1000 * 60))
    
    if (minutesDiff > 0 && minutesDiff <= 15) {
      return `${minutesDiff} min left`
    } else if (minutesDiff <= 0 && minutesDiff >= -30) {
      return 'Due now'
    }
    return priority ? `${priority} priority` : null
  }

  const handleAddMeeting = () => {
    setShowMeetingModal(true)
  }

  const handleAddReminder = () => {
    setShowReminderModal(true)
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
    // Only add if it's today's meeting
    const today = new Date().toISOString().split('T')[0]
    if (newMeeting.date === today) {
      const formattedMeeting = {
        id: newMeeting.id,
        title: newMeeting.title,
        subtitle: newMeeting.type || 'Meeting',
        time: newMeeting.startTime ? newMeeting.startTime.split(':').slice(0, 2).join(':') : '00:00',
        period: newMeeting.startTime && parseInt(newMeeting.startTime.split(':')[0]) >= 12 ? 'PM' : 'AM',
        status: getTimeStatus(newMeeting.startTime),
        date: newMeeting.date,
        type: 'meeting',
        isToday: true
      }
      setMeetings(prev => [formattedMeeting, ...prev])
    }
  }

  const handleReminderCreated = (newReminder) => {
    // Only add if it's today's reminder
    const today = new Date().toISOString().split('T')[0]
    if (newReminder.date === today) {
      const formattedReminder = {
        id: newReminder.id,
        title: newReminder.title,
        subtitle: newReminder.type || 'Reminder',
        time: newReminder.time ? newReminder.time.split(':').slice(0, 2).join(':') : '00:00',
        period: newReminder.time && parseInt(newReminder.time.split(':')[0]) >= 12 ? 'PM' : 'AM',
        status: getReminderStatus(newReminder.time, newReminder.priority),
        date: newReminder.date,
        type: 'reminder',
        priority: newReminder.priority,
        isToday: true
      }
      setReminders(prev => [formattedReminder, ...prev])
    }
  }

  const handleCloseMeetingModal = () => {
    setShowMeetingModal(false)
  }

  const handleCloseReminderModal = () => {
    setShowReminderModal(false)
  }

  // Get filtered items based on active filter
  const getFilteredItems = () => {
    let allItems = []
    
    if (activeFilter === 'all' || activeFilter === 'meetings') {
      allItems = [...allItems, ...meetings]
    }
    
    if (activeFilter === 'all' || activeFilter === 'reminders') {
      allItems = [...allItems, ...reminders]
    }
    
    // Sort by time
    return allItems.sort((a, b) => {
      if (!a.time && !b.time) return 0
      if (!a.time) return 1
      if (!b.time) return -1
      return a.time.localeCompare(b.time)
    })
  }

  useEffect(() => {
    // Check if user is authenticated before fetching
    const token = localStorage.getItem('token');
    if (token) {
      fetchTodayData(); // Fetch both meetings and reminders
      fetchUsers();
    } else {
      console.log('No token found, skipping data fetch');
      setMeetings([]);
      setReminders([]);
    }
  }, [selectedDate])

  return (
    <div className="card-bg theme-transition rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-primary theme-transition font-semibold text-lg">Today's Schedule</h3>
        <div className="flex items-center space-x-2">
          {/* Filter Button */}
          <div className="relative">
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2 rounded-lg text-sm font-medium flex items-center space-x-1 transition-colors ${
                activeFilter !== 'all' 
                  ? 'bg-purple-600 text-white' 
                  : 'bg-gray-600 hover:bg-gray-500 text-gray-300'
              }`}
            >
              <Filter size={16} />
              <span className="hidden sm:inline">Filter</span>
            </button>
            
            {showFilters && (
              <>
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setShowFilters(false)}
                />
                <div className="absolute right-0 top-full mt-1 w-40 card-bg theme-transition border border-gray-600 rounded-lg shadow-lg z-20">
                  <div className="py-1">
                    <button
                      onClick={() => { setActiveFilter('all'); setShowFilters(false) }}
                      className={`w-full px-4 py-2 text-left text-sm transition-colors ${
                        activeFilter === 'all' 
                          ? 'bg-purple-500/20 text-purple-400' 
                          : 'text-secondary hover:bg-gray-700/50'
                      }`}
                    >
                      All Items
                    </button>
                    <button
                      onClick={() => { setActiveFilter('meetings'); setShowFilters(false) }}
                      className={`w-full px-4 py-2 text-left text-sm transition-colors ${
                        activeFilter === 'meetings' 
                          ? 'bg-purple-500/20 text-purple-400' 
                          : 'text-secondary hover:bg-gray-700/50'
                      }`}
                    >
                      Meetings Only
                    </button>
                    <button
                      onClick={() => { setActiveFilter('reminders'); setShowFilters(false) }}
                      className={`w-full px-4 py-2 text-left text-sm transition-colors ${
                        activeFilter === 'reminders' 
                          ? 'bg-purple-500/20 text-purple-400' 
                          : 'text-secondary hover:bg-gray-700/50'
                      }`}
                    >
                      Reminders Only
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
          
          {/* Add Reminder Button */}
          <button 
            onClick={handleAddReminder}
            className="bg-orange-600 hover:bg-orange-700 text-white px-3 py-2 rounded-lg text-sm font-medium flex items-center space-x-1 transition-colors"
          >
            <Bell size={16} />
            <span className="hidden sm:inline">Reminder</span>
          </button>
          
          {/* Add Meeting Button */}
          <button 
            onClick={handleAddMeeting}
            className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-lg text-sm font-medium flex items-center space-x-1 transition-colors"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">Meeting</span>
          </button>
        </div>
      </div>

      {/* Items List */}
      <div className="space-y-4">
        {loading ? (
          // Loading skeleton
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="hover-bg theme-transition rounded-lg p-4 border-l-4 border-purple-500">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="animate-pulse skeleton-bg h-4 w-32 rounded mb-2"></div>
                  <div className="animate-pulse skeleton-bg h-3 w-20 rounded"></div>
                </div>
                <div className="text-right">
                  <div className="animate-pulse skeleton-bg h-4 w-12 rounded mb-1"></div>
                  <div className="animate-pulse skeleton-bg h-3 w-8 rounded"></div>
                </div>
              </div>
            </div>
          ))
        ) : (
          getFilteredItems().map((item) => (
            <div key={`${item.type}-${item.id}`} className={`hover-bg theme-transition rounded-lg p-4 border-l-4 ${
              item.type === 'meeting' ? 'border-purple-500' : 'border-orange-500'
            } cursor-pointer`}>
              <div className="flex justify-between items-start">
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
                  </div>
                  <p className="text-muted theme-transition text-sm">{item.subtitle}</p>
                  {item.status && (
                    <p className={`text-xs mt-1 ${
                      item.status === 'Ongoing' || item.status === 'Due now' ? 'text-green-400' : 
                      item.status.includes('min left') ? 'text-orange-400' :
                      item.priority === 'urgent' ? 'text-red-400' :
                      item.priority === 'high' ? 'text-orange-400' :
                      'text-gray-400'
                    }`}>
                      {item.status}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-primary theme-transition font-medium">{item.time}</div>
                  <div className="text-muted theme-transition text-sm">{item.period}</div>
                </div>
              </div>
            </div>
          ))
        )}

        {!loading && getFilteredItems().length === 0 && (
          <div className="text-center py-8">
            <p className="text-muted theme-transition">
              {activeFilter === 'meetings' ? 'No meetings scheduled for today' :
               activeFilter === 'reminders' ? 'No reminders set for today' :
               'No meetings or reminders scheduled for today'}
            </p>
          </div>
        )}
      </div>

      {/* Meeting Modal */}
      <MeetingModal
        isOpen={showMeetingModal}
        onClose={handleCloseMeetingModal}
        onMeetingCreated={handleMeetingCreated}
        onMeetingUpdated={() => {}} // Not needed for today's meetings component
        meeting={null}
        users={users}
        selectedDate={new Date().toISOString().split('T')[0]}
      />

      {/* Reminder Modal */}
      <ReminderModal
        isOpen={showReminderModal}
        onClose={handleCloseReminderModal}
        onReminderCreated={handleReminderCreated}
        onReminderUpdated={() => {}} // Not needed for today's reminders component
        reminder={null}
        selectedDate={new Date().toISOString().split('T')[0]}
      />
    </div>
  )
}

export default TodayMeetings