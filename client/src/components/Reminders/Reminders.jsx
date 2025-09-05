import { useState, useEffect, useRef } from "react";
import {
  MoreHorizontal,
  Plus,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  Clock,
} from "lucide-react";
import apiService from "../../services/api";

const Reminders = () => {
  const [reminders, setReminders] = useState([]);

  const [loading, setLoading] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const dropdownRef = useRef(null);

  // Fetch reminders from API - limit to 4 for dashboard preview
  const fetchReminders = async () => {
    setLoading(true);
    try {
      console.log('Fetching reminders...'); // Debug log
      const response = await apiService.getReminders({ page: 0, limit: 4 });
      console.log('Reminders full response:', response); // Debug log
      
      if (response && response.data) {
        console.log('Reminders data:', response.data.reminders); // Debug log
        setReminders(response.data.reminders || []);
      } else {
        console.error('Failed to fetch reminders - no data in response:', response);
        setReminders([]);
      }
    } catch (error) {
      console.error("Error fetching reminders:", error);
      console.error("Error details:", error.message, error.stack);
      setReminders([]);
    } finally {
      setLoading(false);
    }
  };

  // Reminder action handlers - prepared for backend integration
  const handleViewReminder = async (reminderId) => {
    try {
      // TODO: Navigate to reminder detail page or open modal
      // const response = await fetch(`/api/reminders/${reminderId}`)
      console.log("View reminder:", reminderId);
      setActiveDropdown(null);
    } catch (error) {
      console.error("Error viewing reminder:", error);
    }
  };

  const handleEditReminder = async (reminderId) => {
    try {
      // TODO: Open edit modal or navigate to edit page
      console.log("Edit reminder:", reminderId);
      setActiveDropdown(null);
    } catch (error) {
      console.error("Error editing reminder:", error);
    }
  };

  const handleDeleteReminder = async (reminderId) => {
    try {
      const response = await apiService.deleteReminder(reminderId);
      if (response.success) {
        setReminders(reminders.filter((reminder) => reminder.id !== reminderId));
        console.log("Reminder deleted successfully");
      } else {
        console.error("Failed to delete reminder:", response.message);
      }
      setActiveDropdown(null);
    } catch (error) {
      console.error("Error deleting reminder:", error);
    }
  };

  const handleCompleteReminder = async (reminderId) => {
    try {
      const response = await apiService.completeReminder(reminderId);
      if (response.success) {
        setReminders(
          reminders.map((reminder) =>
            reminder.id === reminderId
              ? { ...reminder, status: "Completed" }
              : reminder
          )
        );
        console.log("Reminder completed successfully");
      } else {
        console.error("Failed to complete reminder:", response.message);
      }
      setActiveDropdown(null);
    } catch (error) {
      console.error("Error completing reminder:", error);
    }
  };

  const handleSnoozeReminder = async (reminderId) => {
    try {
      const snoozeUntil = new Date(Date.now() + 60 * 60 * 1000); // Snooze for 1 hour
      const response = await apiService.snoozeReminder(reminderId, snoozeUntil);
      if (response.success) {
        setReminders(
          reminders.map((reminder) =>
            reminder.id === reminderId
              ? { ...reminder, status: "Snoozed" }
              : reminder
          )
        );
        console.log("Reminder snoozed successfully");
      } else {
        console.error("Failed to snooze reminder:", response.message);
      }
      setActiveDropdown(null);
    } catch (error) {
      console.error("Error snoozing reminder:", error);
    }
  };

  const handleAddReminder = () => {
    // TODO: Open add reminder modal or navigate to add page
    setShowAddModal(true);
    console.log("Add new reminder");
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setActiveDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    // Check if user is authenticated before fetching
    const token = localStorage.getItem('token');
    if (token) {
      fetchReminders(); // Fetch reminders on component mount
    } else {
      console.log('No token found, skipping reminders fetch');
      setReminders([]);
    }
  }, []);

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case "completed":
        return "bg-green-500/20 text-green-400";
      case "snoozed":
        return "bg-blue-500/20 text-blue-400";
      case "overdue":
        return "bg-red-500/20 text-red-400";
      default:
        return "bg-orange-500/20 text-orange-400";
    }
  };

  const ActionDropdown = ({ reminder }) => (
    <div
      ref={dropdownRef}
      className="absolute right-0 top-8 dropdown-bg theme-transition rounded-lg shadow-lg py-2 z-10 min-w-[150px]"
    >
      <button
        onClick={() => handleViewReminder(reminder.id)}
        className="w-full px-4 py-2 text-left text-secondary hover-bg hover:text-primary theme-transition flex items-center space-x-2"
      >
        <Eye size={16} />
        <span>View</span>
      </button>
      <button
        onClick={() => handleEditReminder(reminder.id)}
        className="w-full px-4 py-2 text-left text-secondary hover-bg hover:text-primary theme-transition flex items-center space-x-2"
      >
        <Edit size={16} />
        <span>Edit</span>
      </button>
      {reminder.status !== "Completed" && (
        <>
          <button
            onClick={() => handleCompleteReminder(reminder.id)}
            className="w-full px-4 py-2 text-left text-secondary hover-bg hover:text-primary theme-transition flex items-center space-x-2"
          >
            <CheckCircle size={16} />
            <span>Complete</span>
          </button>
          <button
            onClick={() => handleSnoozeReminder(reminder.id)}
            className="w-full px-4 py-2 text-left text-secondary hover-bg hover:text-primary theme-transition flex items-center space-x-2"
          >
            <Clock size={16} />
            <span>Snooze</span>
          </button>
        </>
      )}
      <hr className="border-gray-600 dark:border-gray-600 light:border-gray-200 my-1" />
      <button
        onClick={() => handleDeleteReminder(reminder.id)}
        className="w-full px-4 py-2 text-left text-red-400 hover:bg-red-600/20 hover:text-red-300 flex items-center space-x-2"
      >
        <Trash2 size={16} />
        <span>Delete</span>
      </button>
    </div>
  );

  return (
    <div className="card-bg theme-transition rounded-2xl p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-primary theme-transition">Latest Reminders</h2>
        <button
          onClick={handleAddReminder}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2 transition-colors"
        >
          <Plus size={16} />
          <span>Reminder</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-600 dark:border-gray-600 light:border-gray-200">
              <th className="text-left text-muted theme-transition font-medium py-3 px-4">
                Name
              </th>
              <th className="text-left text-muted theme-transition font-medium py-3 px-4">
                Date
              </th>
              <th className="text-left text-muted theme-transition font-medium py-3 px-4">
                Status
              </th>
              <th className="text-left text-muted theme-transition font-medium py-3 px-4">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? // Loading skeleton - 4 items for dashboard preview
                Array.from({ length: 4 }).map((_, index) => (
                  <tr key={index} className="border-b border-gray-700 dark:border-gray-700 light:border-gray-200">
                    <td className="py-4 px-4">
                      <div className="animate-pulse skeleton-bg h-4 w-32 rounded"></div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="animate-pulse skeleton-bg h-4 w-20 rounded"></div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="animate-pulse skeleton-bg h-6 w-16 rounded"></div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="animate-pulse skeleton-bg h-6 w-6 rounded"></div>
                    </td>
                  </tr>
                ))
              : reminders.map((reminder) => (
                  <tr
                    key={reminder.id}
                    className="border-b border-gray-700 dark:border-gray-700 light:border-gray-200 table-row-hover theme-transition"
                  >
                    <td className="py-4 px-4">
                      <span className="text-primary theme-transition font-medium">
                        {reminder.name}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-secondary theme-transition">
                        <div className="flex items-center space-x-2">
                          <span>{new Date(reminder.dueDate).toLocaleDateString()}</span>
                          <span className="text-muted">•</span>
                          <span>{reminder.dueTime}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                          reminder.status
                        )}`}
                      >
                        {reminder.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 relative">
                      <button
                        className="text-muted hover:text-primary theme-transition"
                        onClick={() =>
                          setActiveDropdown(
                            activeDropdown === reminder.id ? null : reminder.id
                          )
                        }
                      >
                        <MoreHorizontal size={20} />
                      </button>
                      {activeDropdown === reminder.id && (
                        <ActionDropdown reminder={reminder} />
                      )}
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
        
        {!loading && reminders.length === 0 && (
          <div className="text-center py-8">
            <p className="text-muted theme-transition">No reminders available</p>
          </div>
        )}
      </div>

      {/* TODO: Add Modal Component for creating new reminders */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="modal-bg theme-transition rounded-lg p-6 w-96">
            <h3 className="text-primary theme-transition text-lg font-semibold mb-4">
              Add New Reminder
            </h3>
            <p className="text-secondary theme-transition mb-4">
              Reminder creation modal will be implemented here.
            </p>
            <button
              onClick={() => setShowAddModal(false)}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reminders;
