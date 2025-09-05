import { useState, useEffect } from "react";
import { X, Calendar, Clock, Bell, Tag, FileText } from "lucide-react";
import apiService from "../services/api";

const ReminderModal = ({
  isOpen,
  onClose,
  onReminderCreated,
  onReminderUpdated,
  reminder = null,
  selectedDate = null,
}) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    priority: "medium",
    type: "general",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isEditing = !!reminder;

  useEffect(() => {
    if (reminder) {
      setFormData({
        title: reminder.title || "",
        description: reminder.description || "",
        date: reminder.date || "",
        time: reminder.time || "",
        priority: reminder.priority || "medium",
        type: reminder.type || "general",
      });
    } else {
      // Set default date if selectedDate is provided
      const defaultDate = selectedDate 
        ? (typeof selectedDate === 'string' ? selectedDate : new Date().toISOString().split('T')[0])
        : new Date().toISOString().split('T')[0];
        
      setFormData({
        title: "",
        description: "",
        date: defaultDate,
        time: "",
        priority: "medium",
        type: "general",
      });
    }
    setError("");
  }, [reminder, isOpen, selectedDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Prepare the data for submission
      const submitData = {
        title: formData.title,
        description: formData.description,
        date: formData.date,
        time: formData.time,
        priority: formData.priority,
        type: formData.type,
      };

      // Remove empty values
      Object.keys(submitData).forEach((key) => {
        if (submitData[key] === "") {
          delete submitData[key];
        }
      });

      if (isEditing) {
        const response = await apiService.updateReminder(reminder.id, submitData);
        if (response.success) {
          const updatedReminder = {
            id: response.data.reminder._id || response.data.reminder.id,
            title: response.data.reminder.title,
            description: response.data.reminder.description,
            date: response.data.reminder.date,
            time: response.data.reminder.time,
            priority: response.data.reminder.priority,
            type: response.data.reminder.type,
            status: response.data.reminder.status || 'active',
            createdAt: response.data.reminder.createdAt,
            updatedAt: response.data.reminder.updatedAt,
          };
          onReminderUpdated(updatedReminder);
          onClose();
        } else {
          setError(response.message || "Failed to update reminder");
        }
      } else {
        const response = await apiService.createReminder(submitData);
        if (response.success) {
          const newReminder = {
            id: response.data.reminder._id || response.data.reminder.id,
            title: response.data.reminder.title,
            description: response.data.reminder.description,
            date: response.data.reminder.date,
            time: response.data.reminder.time,
            priority: response.data.reminder.priority,
            type: response.data.reminder.type,
            status: response.data.reminder.status || 'active',
            createdAt: response.data.reminder.createdAt,
            updatedAt: response.data.reminder.updatedAt,
          };
          onReminderCreated(newReminder);
          onClose();
        } else {
          setError(response.message || "Failed to create reminder");
        }
      }
    } catch (error) {
      console.error("Error saving reminder:", error);
      setError(error.message || "An error occurred while saving the reminder");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card-bg theme-transition rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-600">
          <h2 className="text-xl font-semibold text-primary theme-transition">
            {isEditing ? "Edit Reminder" : "Create New Reminder"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-300 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Reminder Title */}
          <div>
            <label className="block text-sm font-medium text-secondary theme-transition mb-2">
              <Tag size={16} className="inline mr-2" />
              Reminder Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="w-full input-bg theme-transition rounded-lg px-3 py-2 text-primary placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Enter reminder title"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-secondary theme-transition mb-2">
              <FileText size={16} className="inline mr-2" />
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="w-full input-bg theme-transition rounded-lg px-3 py-2 text-primary placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
              placeholder="Enter reminder description"
            />
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-secondary theme-transition mb-2">
              <Calendar size={16} className="inline mr-2" />
              Date *
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              min={new Date().toISOString().split("T")[0]}
              className="w-full input-bg theme-transition rounded-lg px-3 py-2 text-primary focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Time */}
          <div>
            <label className="block text-sm font-medium text-secondary theme-transition mb-2">
              <Clock size={16} className="inline mr-2" />
              Time
            </label>
            <input
              type="time"
              name="time"
              value={formData.time}
              onChange={handleChange}
              className="w-full input-bg theme-transition rounded-lg px-3 py-2 text-primary focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-medium text-secondary theme-transition mb-2">
              <Bell size={16} className="inline mr-2" />
              Priority
            </label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className="w-full input-bg theme-transition rounded-lg px-3 py-2 text-primary focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          {/* Type */}
          <div>
            <label className="block text-sm font-medium text-secondary theme-transition mb-2">
              Reminder Type
            </label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="w-full input-bg theme-transition rounded-lg px-3 py-2 text-primary focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="general">General</option>
              <option value="meeting">Meeting</option>
              <option value="task">Task</option>
              <option value="appointment">Appointment</option>
              <option value="deadline">Deadline</option>
            </select>
          </div>

          {/* Actions */}
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-600 text-secondary hover:bg-gray-700/50 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-600/50 text-white rounded-lg transition-colors"
            >
              {loading
                ? "Saving..."
                : isEditing
                ? "Update Reminder"
                : "Create Reminder"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReminderModal;