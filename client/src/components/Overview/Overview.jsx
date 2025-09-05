import TaskStats from "../TaskStats";
import TaskList from "../TaskList";
import Reminders from "../Reminders";
import MeetingsAndCalendar from "../MeetingsAndCalendar";
import DebugInfo from "../DebugInfo";

const Overview = () => {
  return (
    <div className="space-y-8">
      {/* Page Title */}
      <h1 className="text-2xl font-semibold text-primary theme-transition">Overview</h1>

      {/* Task Statistics Cards */}
      <TaskStats />

      {/* Task List Section */}
      <TaskList />

      {/* Reminders Section */}
      <Reminders />

      {/* Meetings and Calendar Section */}
      <MeetingsAndCalendar />
      
      {/* Debug Info - Remove in production */}
      <DebugInfo />
    </div>
  );
};

export default Overview;
