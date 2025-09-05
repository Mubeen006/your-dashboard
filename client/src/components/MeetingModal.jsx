import { useState, useEffect } from "react";
import { X, Calendar, Clock, Users, MapPin, FileText, Tag } from "lucide-react";
import apiService from "../services/api";

const MeetingModal = ({
  isOpen,
  onClose,
  onMeetingCreated,
  onMeetingUpdated,
  meeting = null,
  users = [],
  selectedDate = null,
}) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    startTime: "",
    endTime: "",
    location: "",
    type: "meeting",
    attendees: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isEditing = !!meeting;

  useEffect(() => {
    if (meeting) {
      setFormData({
        title: meeting.title || "",
        description: meeting.description || "",
        date: meeting.date || "",
        startTime: meeting.startTime || "",
        endTime: meeting.endTime || "",
        location: meeting.location || "",
        type: meeting.type || "meeting",
        attendees: meeting.attendees || [],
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
        startTime: "",
        endTime: "",
        location: "",
        type: "meeting",
        attendees: [],
      });
    }
    setError("");
  }, [meeting, isOpen, selectedDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    console.log("Submitting meeting data:", formData); // Debug log

    try {
      // Validate time
      if (formData.startTime && formData.endTime) {
        const startTime = new Date(`2000-01-01T${formData.startTime}`);
        const endTime = new Date(`2000-01-01T${formData.endTime}`);
        
        if (endTime <= startTime) {
          setError("End time must be after start time");
          setLoading(false);
          return;
        }
      }

      // Prepare the data for submission
      const submitData = {
        title: formData.title,
        description: formData.description,
        date: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
        location: formData.location,
        type: formData.type,
        // Calculate duration if both times are provided
        duration: formData.startTime && formData.endTime 
          ? Math.round((new Date(`2000-01-01T${formData.endTime}`) - new Date(`2000-01-01T${formData.startTime}`)) / (1000 * 60))
          : undefined,
        // Skip attendees for now to avoid backend issues
        // attendees: formData.attendees && formData.attendees.length > 0 && formData.attendees[0] !== '' ? formData.attendees : undefined,
      };

      // Remove undefined values and empty arrays
      Object.keys(submitData).forEach((key) => {
        if (submitData[key] === undefined || submitData[key] === "" || 
            (Array.isArray(submitData[key]) && submitData[key].length === 0)) {
          delete submitData[key];
        }
      });

      console.log("Prepared submit data:", submitData); // Debug log
      console.log("Available users:", users); // Debug log
      console.log("Selected attendees:", formData.attendees); // Debug log

      if (isEditing) {
        const response = await apiService.updateMeeting(meeting.id, submitData);
        if (response.success) {
          const updatedMeeting = {
            id: response.data.meeting._id || response.data.meeting.id,
            title: response.data.meeting.title,
            description: response.data.meeting.description,
            date: response.data.meeting.date,
            startTime: response.data.meeting.startTime,
            endTime: response.data.meeting.endTime,
            location: response.data.meeting.location,
            type: response.data.meeting.type,
            status: response.data.meeting.status || 'scheduled',
            duration: response.data.meeting.duration,
            attendees: response.data.meeting.attendees || [],
            createdAt: response.data.meeting.createdAt,
            updatedAt: response.data.meeting.updatedAt,
          };
          onMeetingUpdated(updatedMeeting);
          onClose();
        } else {
          console.error("Update meeting error:", response);
          setError(response.message || "Failed to update meeting");
        }
      } else {
        const response = await apiService.createMeeting(submitData);
        if (response.success) {
          const newMeeting = {
            id: response.data.meeting._id || response.data.meeting.id,
            title: response.data.meeting.title,
            description: response.data.meeting.description,
            date: response.data.meeting.date,
            startTime: response.data.meeting.startTime,
            endTime: response.data.meeting.endTime,
            location: response.data.meeting.location,
            type: response.data.meeting.type,
            status: response.data.meeting.status || 'scheduled',
            duration: response.data.meeting.duration,
            attendees: response.data.meeting.attendees || [],
            createdAt: response.data.meeting.createdAt,
            updatedAt: response.data.meeting.updatedAt,
          };
          onMeetingCreated(newMeeting);
          onClose();
        } else {
          console.error("Create meeting error:", response);
          setError(response.message || "Failed to create meeting");
        }
      }
    } catch (error) {
      console.error("Error saving meeting:", error);
      
      if (error.message.includes("Validation errors")) {
        setError("Please check all required fields and try again");
      } else {
        setError(error.message || "An error occurred while saving the meeting");
      }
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

  const handleAttendeesChange = (e) => {
    const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
    // Filter out empty values
    const validAttendees = selectedOptions.filter(id => id && id.trim() !== '');
    setFormData((prev) => ({
      ...prev,
      attendees: validAttendees,
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card-bg theme-transition rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-600">
          <h2 className="text-xl font-semibold text-primary theme-transition">
            {isEditing ? "Edit Meeting" : "Create New Meeting"}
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

          {/* Meeting Title */}
          <div>
            <label className="block text-sm font-medium text-secondary theme-transition mb-2">
              <Tag size={16} className="inline mr-2" />
              Meeting Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="w-full input-bg theme-transition rounded-lg px-3 py-2 text-primary placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Enter meeting title"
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
              placeholder="Enter meeting description"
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

          {/* Time Range */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary theme-transition mb-2">
                <Clock size={16} className="inline mr-2" />
                Start Time *
              </label>
              <input
                type="time"
                name="startTime"
                value={formData.startTime}
                onChange={handleChange}
                required
                className="w-full input-bg theme-transition rounded-lg px-3 py-2 text-primary focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary theme-transition mb-2">
                <Clock size={16} className="inline mr-2" />
                End Time *
              </label>
              <input
                type="time"
                name="endTime"
                value={formData.endTime}
                onChange={handleChange}
                required
                className="w-full input-bg theme-transition rounded-lg px-3 py-2 text-primary focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-secondary theme-transition mb-2">
              <MapPin size={16} className="inline mr-2" />
              Location
            </label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="w-full input-bg theme-transition rounded-lg px-3 py-2 text-primary placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Enter meeting location or link"
            />
          </div>

          {/* Meeting Type */}
          <div>
            <label className="block text-sm font-medium text-secondary theme-transition mb-2">
              Meeting Type
            </label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="w-full input-bg theme-transition rounded-lg px-3 py-2 text-primary focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="meeting">Meeting</option>
              <option value="presentation">Presentation</option>
              <option value="workshop">Workshop</option>
              <option value="interview">Interview</option>
              <option value="call">Call</option>
            </select>
          </div>

          {/* Attendees - Temporarily disabled due to backend issues */}
          {false && (
            <div>
              <label className="block text-sm font-medium text-secondary theme-transition mb-2">
                <Users size={16} className="inline mr-2" />
                Attendees (Optional)
              </label>
              <select
                name="attendees"
                multiple
                value={formData.attendees}
                onChange={handleAttendeesChange}
                className="w-full input-bg theme-transition rounded-lg px-3 py-2 text-primary focus:outline-none focus:ring-2 focus:ring-purple-500 min-h-[100px]"
              >
                <option value="">-- No attendees selected --</option>
                {users.map((user) => (
                  <option key={user._id || user.id} value={user._id || user.id}>
                    {user.firstName} {user.lastName} ({user.email})
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted theme-transition mt-1">
                Hold Ctrl/Cmd to select multiple attendees. Leave empty if no specific attendees.
              </p>
            </div>
          )}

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
                ? "Update Meeting"
                : "Create Meeting"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MeetingModal;