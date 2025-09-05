import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const Calendar = ({ selectedDate, onDateSelect }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState("Day"); // 'Day' or 'Week'

  // Generate calendar days for the current month
  const generateCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = new Date(year, month, 1).getDay();

    const days = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }

    return days;
  };

  const handleDateClick = (day) => {
    if (day && onDateSelect) {
      onDateSelect(day);
    }
  };

  const handlePrevMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1)
    );
  };

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const dayNames = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  return (
    <div className="card-bg theme-transition rounded-2xl p-6">
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={handlePrevMonth}
            className="text-muted hover:text-primary theme-transition"
          >
            <ChevronLeft size={20} />
          </button>
          <h3 className="text-primary theme-transition font-semibold text-lg">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h3>
          <button
            onClick={handleNextMonth}
            className="text-muted hover:text-primary theme-transition"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* View Mode Toggle */}
        <div className="flex toggle-bg theme-transition rounded-lg p-1">
          <button
            onClick={() => setViewMode("Day")}
            className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
              viewMode === "Day"
                ? "toggle-active text-primary"
                : "text-muted hover:text-primary"
            }`}
          >
            Day
          </button>
          <button
            onClick={() => setViewMode("Week")}
            className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
              viewMode === "Week"
                ? "toggle-active text-primary"
                : "text-muted hover:text-primary"
            }`}
          >
            Week
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 mb-4">
        {dayNames.map((day) => (
          <div
            key={day}
            className="text-center text-muted theme-transition text-sm font-medium py-2"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {generateCalendarDays().map((day, index) => (
          <button
            key={index}
            onClick={() => handleDateClick(day)}
            className={`
              aspect-square flex items-center justify-center text-sm font-medium rounded-lg transition-colors theme-transition
              ${day === null ? "invisible" : ""}
              ${
                day === selectedDate
                  ? "bg-purple-600 text-white"
                  : "text-secondary hover-bg hover:text-primary"
              }
            `}
          >
            {day}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Calendar;
