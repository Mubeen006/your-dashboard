import { useState, useEffect, useRef } from "react";
import {
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Play,
  Pause,
  CheckCircle,
  RotateCcw,
} from "lucide-react";
import apiService from "../../services/api";

const TaskList = () => {
  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const dropdownRef = useRef(null);

  // Fetch tasks from backend - limit to 3 for dashboard preview
  const fetchTasks = async (limit = 3) => {
    setLoading(true);
    try {
      console.log('Fetching tasks with limit:', limit); // Debug log
      const response = await apiService.getTasks({ page: 0, limit });
      console.log('TaskList full response:', response); // Debug log
      
      if (response && response.data) {
        console.log('Tasks data:', response.data.tasks); // Debug log
        setTasks(response.data.tasks || []);
      } else {
        console.error('Failed to fetch tasks - no data in response:', response);
        setTasks([]);
      }
    } catch (error) {
      console.error("Error fetching tasks:", error);
      console.error("Error details:", error.message, error.stack);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  // Task action handlers - integrated with backend like TasksPage
  const handleViewTask = async (taskId) => {
    try {
      // TODO: Navigate to task detail page or open modal
      console.log("View task:", taskId);
      setActiveDropdown(null);
    } catch (error) {
      console.error("Error viewing task:", error);
    }
  };

  const handleEditTask = async (taskId) => {
    try {
      // TODO: Open edit modal or navigate to edit page
      console.log("Edit task:", taskId);
      setActiveDropdown(null);
    } catch (error) {
      console.error("Error editing task:", error);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return
    }

    try {
      const response = await apiService.deleteTask(taskId);
      if (response.success) {
        setTasks(tasks.filter((task) => task.id !== taskId));
        console.log("Task deleted successfully");
      } else {
        console.error("Failed to delete task:", response.message);
      }
      setActiveDropdown(null);
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const response = await apiService.updateTaskStatus(taskId, newStatus);
      if (response.success) {
        // Update the task with new status and potentially new progress
        const updatedTask = { 
          status: newStatus,
          progress: newStatus === 'Complete' ? 100 : 
                   newStatus === 'pending' ? 0 : 
                   tasks.find(t => t.id === taskId)?.progress || 0
        }
        setTasks(
          tasks.map((task) =>
            task.id === taskId ? { ...task, ...updatedTask } : task
          )
        );
        console.log("Task status updated successfully");
      } else {
        console.error("Failed to update task status:", response.message);
      }
      setActiveDropdown(null);
    } catch (error) {
      console.error("Error updating task status:", error);
    }
  };

  const handleCompleteTask = async (taskId) => {
    try {
      const response = await apiService.completeTask(taskId);
      if (response.success) {
        setTasks(
          tasks.map((task) =>
            task.id === taskId
              ? {
                  ...task,
                  status: "Complete",
                  progress: 100,
                }
              : task
          )
        );
        console.log("Task completed successfully");
      } else {
        console.error("Failed to complete task:", response.message);
      }
      setActiveDropdown(null);
    } catch (error) {
      console.error("Error completing task:", error);
    }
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
      fetchTasks(3); // Fetch first 3 tasks for dashboard preview
    } else {
      console.log('No token found, skipping tasks fetch');
      setTasks([]);
    }
  }, []);

  const getStatusDisplay = (status, progress) => {
    return (
      <div className="flex flex-col space-y-1">
        <span className="text-xs text-gray-400 capitalize">{status}</span>
        <div className="flex items-center space-x-2">
          <div className="flex-1 bg-gray-600 rounded-full h-1.5 min-w-[80px]">
            <div
              className={`h-1.5 rounded-full ${
                status === "Complete"
                  ? "bg-green-500"
                  : status === "Closed"
                  ? "bg-blue-500"
                  : "bg-orange-500"
              }`}
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <span className="text-xs text-gray-400 min-w-[30px]">
            {progress}%
          </span>
        </div>
      </div>
    );
  };

  const getStatusActions = (task) => {
    const actions = []
    
    if (task.status !== 'Complete') {
      actions.push({
        icon: CheckCircle,
        label: 'Mark Complete',
        action: () => handleCompleteTask(task.id),
        className: 'text-green-400 hover:bg-green-500/20'
      })
    }

    if (task.status === 'pending') {
      actions.push({
        icon: Play,
        label: 'Start Progress',
        action: () => handleStatusChange(task.id, 'in progress'),
        className: 'text-blue-400 hover:bg-blue-500/20'
      })
    }

    if (task.status === 'in progress') {
      actions.push({
        icon: Pause,
        label: 'Pause Task',
        action: () => handleStatusChange(task.id, 'paused'),
        className: 'text-yellow-400 hover:bg-yellow-500/20'
      })
    }

    if (task.status === 'paused') {
      actions.push({
        icon: Play,
        label: 'Resume Task',
        action: () => handleStatusChange(task.id, 'in progress'),
        className: 'text-blue-400 hover:bg-blue-500/20'
      })
    }

    if (task.status === 'Complete') {
      actions.push({
        icon: RotateCcw,
        label: 'Reopen Task',
        action: () => handleStatusChange(task.id, 'pending'),
        className: 'text-orange-400 hover:bg-orange-500/20'
      })
    }

    return actions
  }

  const ActionDropdown = ({ task }) => (
    <div
      ref={dropdownRef}
      className="absolute right-0 top-8 card-bg theme-transition border border-gray-600 rounded-lg shadow-lg py-1 z-10 min-w-[150px]"
    >
      {/* View Task */}
      <button
        onClick={() => handleViewTask(task.id)}
        className="w-full px-4 py-2 text-left text-sm text-secondary hover:bg-gray-700/50 flex items-center space-x-2 transition-colors"
      >
        <Eye size={16} />
        <span>View Task</span>
      </button>

      {/* Edit Task */}
      <button
        onClick={() => handleEditTask(task.id)}
        className="w-full px-4 py-2 text-left text-sm text-secondary hover:bg-gray-700/50 flex items-center space-x-2 transition-colors"
      >
        <Edit size={16} />
        <span>Edit Task</span>
      </button>

      {/* Status Actions */}
      {getStatusActions(task).map((action, index) => (
        <button
          key={index}
          onClick={action.action}
          className={`w-full px-4 py-2 text-left text-sm flex items-center space-x-2 transition-colors ${action.className}`}
        >
          <action.icon size={16} />
          <span>{action.label}</span>
        </button>
      ))}

      {/* Divider */}
      <div className="border-t border-gray-600 my-1" />

      {/* Delete Task */}
      <button
        onClick={() => handleDeleteTask(task.id)}
        className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-red-500/20 flex items-center space-x-2 transition-colors"
      >
        <Trash2 size={16} />
        <span>Delete Task</span>
      </button>
    </div>
  );

  return (
    <div className="card-bg theme-transition rounded-2xl p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-primary theme-transition">Recent Tasks</h2>
        <button className="text-purple-400 hover:text-purple-300 text-sm font-medium transition-colors">
          View All
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-600 dark:border-gray-600 light:border-gray-200">
              <th className="text-left text-muted theme-transition font-medium py-3 px-4">
                Task name
              </th>
              <th className="text-left text-muted theme-transition font-medium py-3 px-4">
                Assign By
              </th>
              <th className="text-left text-muted theme-transition font-medium py-3 px-4">
                Status
              </th>
              <th className="text-left text-muted theme-transition font-medium py-3 px-4">
                Date
              </th>
              <th className="text-left text-muted theme-transition font-medium py-3 px-4">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? // Loading skeleton - 3 items for dashboard preview
                Array.from({ length: 3 }).map((_, index) => (
                  <tr key={index} className="border-b border-gray-700">
                    <td className="py-4 px-4">
                      <div className="animate-pulse bg-gray-600 h-4 w-24 rounded"></div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="animate-pulse bg-gray-600 h-4 w-20 rounded"></div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="animate-pulse bg-gray-600 h-6 w-16 rounded"></div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="animate-pulse bg-gray-600 h-4 w-16 rounded"></div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="animate-pulse bg-gray-600 h-6 w-6 rounded"></div>
                    </td>
                  </tr>
                ))
              : tasks.map((task) => (
                  <tr
                    key={task.id}
                    className="border-b border-gray-700 dark:border-gray-700 light:border-gray-200 hover-bg theme-transition"
                  >
                    <td className="py-4 px-4">
                      <span className="text-primary theme-transition font-medium">
                        {task.name}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-secondary theme-transition">
                        {task.assignedBy || 'Unassigned'}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      {getStatusDisplay(task.status, task.progress)}
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-secondary theme-transition">
                        {task.date}
                      </span>
                    </td>
                    <td className="py-4 px-4 relative">
                      <button
                        className="text-muted hover:text-primary theme-transition"
                        onClick={() =>
                          setActiveDropdown(
                            activeDropdown === task.id ? null : task.id
                          )
                        }
                      >
                        <MoreHorizontal size={20} />
                      </button>
                      {activeDropdown === task.id && (
                        <ActionDropdown task={task} />
                      )}
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
        
        {!loading && tasks.length === 0 && (
          <div className="text-center py-8">
            <p className="text-muted theme-transition">No tasks available</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskList;
