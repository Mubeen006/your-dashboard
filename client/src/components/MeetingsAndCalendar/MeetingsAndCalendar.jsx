import { useState } from 'react'
import TodayMeetings from '../TodayMeetings'
import Calendar from '../Calendar'

const MeetingsAndCalendar = () => {
  const [selectedDate, setSelectedDate] = useState(19) // Current selected date

  const handleDateSelect = (date) => {
    setSelectedDate(date)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Left Column - Today Meetings */}
      <TodayMeetings selectedDate={selectedDate} />
      
      {/* Right Column - Calendar */}
      <Calendar selectedDate={selectedDate} onDateSelect={handleDateSelect} />
    </div>
  )
}

export default MeetingsAndCalendar