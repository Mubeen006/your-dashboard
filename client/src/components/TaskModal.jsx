import { useState, useEffect } from "react";
import { X, Calendar, User, Flag, Tag } from "lucide-react";
import apiService from "../services/api";

const TaskModal = ({
  isOpen,
  onClose,
  onTaskCreated,
  onTaskUpdated,
  task = null,
  users = [],
}) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    assignedTo: "",
    dueDate: "",
    priority: "medium",
    category: "general",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isEditing = !!task;

  useEffect(() => {
    if (task) {
      // Handle both populated and non-populated assignedTo
      const assignedToId = task.assignedTo?._id || task.assignedTo || "";

      setFormData({
        name: task.name || "",
        description: task.description || "",
        assignedTo: assignedToId,
        dueDate: task.dueDate
          ? new Date(task.dueDate).toISOString().split("T")[0]
          : "",
        priority: task.priority || "medium",
        category: task.category || "general",
      });
    } else {
      setFormData({
        name: "",
        description: "",
        assignedTo: "",
        dueDate: "",
        priority: "medium",
        category: "general",
      });
    }
    setError("");
  }, [task, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    console.log("Submitting form data:", formData); // Debug log

    try {
      // Prepare the data for submission
      const submitData = {
        ...formData,
        dueDate: formData.dueDate
          ? new Date(formData.dueDate + "T00:00:00.000Z").toISOString()
          : undefined,
      };

      // Remove undefined values
      Object.keys(submitData).forEach((key) => {
        if (submitData[key] === undefined || submitData[key] === "") {
          delete submitData[key];
        }
      });

      console.log("Prepared submit data:", submitData); // Debug log

      if (isEditing) {
        const response = await apiService.updateTask(task.id, submitData);
        if (response.success) {
          // Format the task for the frontend
          const updatedTask = {
            id: response.data.task._id,
            name: response.data.task.name,
            description: response.data.task.description,
            assignedBy: response.data.task.assignedBy
              ? `${response.data.task.assignedBy.firstName} ${response.data.task.assignedBy.lastName}`
              : "Unknown",
            assignedToName: response.data.task.assignedTo
              ? `${response.data.task.assignedTo.firstName} ${response.data.task.assignedTo.lastName}`
              : "Unassigned",
            status: response.data.task.status,
            progress: response.data.task.progress,
            priority: response.data.task.priority,
            date: response.data.task.dueDate
              ? new Date(response.data.task.dueDate).toISOString().split("T")[0]
              : "",
            dueDate: response.data.task.dueDate,
            createdAt: response.data.task.createdAt,
            updatedAt: response.data.task.updatedAt,
            category: response.data.task.category,
            assignedTo: response.data.task.assignedTo,
            // Store the full objects for future reference
            assignedByObj: response.data.task.assignedBy,
            assignedToObj: response.data.task.assignedTo,
          };
          onTaskUpdated(updatedTask);
          onClose();
        } else {
          console.error("Update task error:", response);
          setError(response.message || "Failed to update task");
        }
      } else {
        const response = await apiService.createTask(submitData);
        if (response.success) {
          // Format the task for the frontend
          const newTask = {
            id: response.data.task._id,
            name: response.data.task.name,
            description: response.data.task.description,
            assignedBy: response.data.task.assignedBy
              ? `${response.data.task.assignedBy.firstName} ${response.data.task.assignedBy.lastName}`
              : "Unknown",
            assignedToName: response.data.task.assignedTo
              ? `${response.data.task.assignedTo.firstName} ${response.data.task.assignedTo.lastName}`
              : "Unassigned",
            status: response.data.task.status,
            progress: response.data.task.progress,
            priority: response.data.task.priority,
            date: response.data.task.dueDate
              ? new Date(response.data.task.dueDate).toISOString().split("T")[0]
              : "",
            dueDate: response.data.task.dueDate,
            createdAt: response.data.task.createdAt,
            updatedAt: response.data.task.updatedAt,
            category: response.data.task.category,
            assignedTo: response.data.task.assignedTo,
            assignedByObj: response.data.task.assignedBy,
            assignedToObj: response.data.task.assignedTo,
          };
          onTaskCreated(newTask);
          onClose();
        } else {
          console.error("Create task error:", response);
          setError(response.message || "Failed to create task");
        }
      }
    } catch (error) {
      console.error("Error saving task:", error);
      // Try to extract more specific error information
      if (error.message.includes("Validation errors")) {
        setError("Please check all required fields and try again");
      } else {
        setError("An error occurred while saving the task");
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card-bg theme-transition rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-600">
          <h2 className="text-xl font-semibold text-primary theme-transition">
            {isEditing ? "Edit Task" : "Create New Task"}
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

          {/* Task Name */}
          <div>
            <label className="block text-sm font-medium text-secondary theme-transition mb-2">
              <Tag size={16} className="inline mr-2" />
              Task Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full input-bg theme-transition rounded-lg px-3 py-2 text-primary placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Enter task name"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-secondary theme-transition mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="w-full input-bg theme-transition rounded-lg px-3 py-2 text-primary placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
              placeholder="Enter task description"
            />
          </div>

          {/* Assigned To */}
          <div>
            <label className="block text-sm font-medium text-secondary theme-transition mb-2">
              <User size={16} className="inline mr-2" />
              Assign To *
            </label>
            <select
              name="assignedTo"
              value={formData.assignedTo}
              onChange={handleChange}
              required
              className="w-full input-bg theme-transition rounded-lg px-3 py-2 text-primary focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="">Select user</option>
              {users.map((user) => (
                <option key={user._id || user.id} value={user._id || user.id}>
                  {user.firstName} {user.lastName} ({user.email})
                </option>
              ))}
            </select>
          </div>

          {/* Due Date */}
          <div>
            <label className="block text-sm font-medium text-secondary theme-transition mb-2">
              <Calendar size={16} className="inline mr-2" />
              Due Date *
            </label>
            <input
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              required
              min={new Date().toISOString().split("T")[0]}
              className="w-full input-bg theme-transition rounded-lg px-3 py-2 text-primary focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-medium text-secondary theme-transition mb-2">
              <Flag size={16} className="inline mr-2" />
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
            </select>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-secondary theme-transition mb-2">
              Category
            </label>
            <input
              type="text"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full input-bg theme-transition rounded-lg px-3 py-2 text-primary placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="e.g., Development, Design, Marketing"
            />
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
                ? "Update Task"
                : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;
