import { useEffect, useMemo, useState } from "react";
import API from "../services/api";

const initialForm = {
  title: "",
  description: "",
  category: "General",
  priority: "Medium",
  dueDate: "",
};

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [editingTask, setEditingTask] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  // Fetch tasks
  const fetchTasks = async () => {
    try {
      setError("");
      const response = await API.get("/api/tasks");
      setTasks(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load tasks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Handle form inputs
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Open create form
  const handleAddTask = () => {
    setEditingTask(null);
    setFormData(initialForm);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  // Open edit form
  const handleEditTask = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || "",
      category: task.category || "General",
      priority: task.priority,
      dueDate: task.dueDate
        ? new Date(task.dueDate).toISOString().slice(0, 10)
        : "",
    });
    setMessage("");
    setError("");
    setShowForm(true);
  };

  // Create or update task
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      if (editingTask) {
        await API.put(`/api/tasks/${editingTask._id}`, formData);
        setMessage("Task updated successfully!");
      } else {
        await API.post("/api/tasks", formData);
        setMessage("Task created successfully!");
      }

      setFormData(initialForm);
      setEditingTask(null);
      setShowForm(false);

      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  // Delete task
  const handleDeleteTask = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?",
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await API.delete(`/api/tasks/${id}`);

      setTasks((prev) => prev.filter((task) => task._id !== id));
      setMessage("Task deleted successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete task.");
    }
  };

  // Update task status
  const handleStatusChange = async (id, status) => {
    try {
      setError("");

      const response = await API.put(`/api/tasks/${id}`, {
        status,
      });

      setTasks((prev) =>
        prev.map((task) => (task._id === id ? response.data.task : task)),
      );

      setMessage("Task status updated!");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update status.");
    }
  };

  // Filter tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        (task.category || "").toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || task.status === statusFilter;

      const matchesPriority =
        priorityFilter === "All" || task.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tasks, search, statusFilter, priorityFilter]);

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed",
  ).length;

  const pendingTasks = tasks.filter((task) => task.status === "Pending").length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "In Progress",
  ).length;

  const getPriorityStyle = (priority) => {
    if (priority === "High") {
      return "bg-red-50 text-red-700";
    }

    if (priority === "Low") {
      return "bg-blue-50 text-blue-700";
    }

    return "bg-amber-50 text-amber-700";
  };

  const getStatusStyle = (status) => {
    if (status === "Completed") {
      return "bg-green-100 text-green-800";
    }

    if (status === "In Progress") {
      return "bg-blue-50 text-blue-700";
    }

    return "bg-gray-100 text-gray-700";
  };

  const formatDate = (date) => {
    if (!date) return "No date";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-green-700">Stay organised</p>

          <h1 className="text-3xl font-bold text-[#123B2A] mt-1">
            Task Manager
          </h1>

          <p className="text-gray-500 mt-2">
            Plan your work and keep track of your daily tasks.
          </p>
        </div>

        <button
          onClick={handleAddTask}
          className="bg-[#1B5E3B] hover:bg-[#123B2A] text-white px-5 py-3 rounded-xl font-semibold transition"
        >
          + Add New Task
        </button>
      </div>

      {/* Messages */}
      {message && (
        <div className="bg-green-50 text-green-800 p-3 rounded-xl">
          {message}
        </div>
      )}

      {error && (
        <div className="bg-red-50 text-red-700 p-3 rounded-xl">{error}</div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-sm text-gray-500">Total Tasks</p>
          <h2 className="text-3xl font-bold text-[#123B2A] mt-2">
            {tasks.length}
          </h2>
          <p className="text-sm text-gray-400 mt-2">All your tasks</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-sm text-gray-500">Pending</p>
          <h2 className="text-3xl font-bold text-amber-600 mt-2">
            {pendingTasks}
          </h2>
          <p className="text-sm text-gray-400 mt-2">Waiting to start</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-sm text-gray-500">In Progress</p>
          <h2 className="text-3xl font-bold text-blue-600 mt-2">
            {inProgressTasks}
          </h2>
          <p className="text-sm text-gray-400 mt-2">Currently working</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-sm text-gray-500">Completed</p>
          <h2 className="text-3xl font-bold text-green-700 mt-2">
            {completedTasks}
          </h2>
          <p className="text-sm text-gray-400 mt-2">Successfully finished</p>
        </div>
      </div>

      {/* Create / Edit Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-[#123B2A]">
              {editingTask ? "Edit Task" : "Create New Task"}
            </h2>

            <button
              onClick={() => {
                setShowForm(false);
                setEditingTask(null);
                setFormData(initialForm);
              }}
              className="text-gray-500 hover:text-red-600 text-xl"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Task Title *
              </label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter task title"
                required
                maxLength={100}
                className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-green-700"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your task..."
                rows="3"
                className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-green-700"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Category
                </label>

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-green-700"
                >
                  <option value="General">General</option>
                  <option value="Learning">Learning</option>
                  <option value="University">University</option>
                  <option value="Personal">Personal</option>
                  <option value="Project">Project</option>
                  <option value="Work">Work</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Priority
                </label>

                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-green-700"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Due Date *
                </label>

                <input
                  type="date"
                  name="dueDate"
                  value={formData.dueDate}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-green-700"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="bg-[#1B5E3B] hover:bg-[#123B2A] text-white px-6 py-3 rounded-xl font-semibold disabled:opacity-60"
              >
                {submitting
                  ? "Saving..."
                  : editingTask
                    ? "Update Task"
                    : "Create Task"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingTask(null);
                  setFormData(initialForm);
                }}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-semibold"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="border border-gray-200 rounded-xl p-3 outline-none focus:border-green-700"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-200 rounded-xl p-3 outline-none focus:border-green-700"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="border border-gray-200 rounded-xl p-3 outline-none focus:border-green-700"
          >
            <option value="All">All Priorities</option>
            <option value="Low">Low Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="High">High Priority</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      <div>
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-bold text-[#123B2A]">Your Tasks</h2>

          <p className="text-sm text-gray-500">
            {filteredTasks.length} tasks found
          </p>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl p-10 text-center text-gray-500">
            Loading tasks...
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
            <div className="text-4xl mb-3">📝</div>
            <h3 className="text-lg font-semibold text-[#123B2A]">
              No tasks found
            </h3>
            <p className="text-gray-500 mt-2">
              Create a new task or change your filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredTasks.map((task) => (
              <div
                key={task._id}
                className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition"
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-green-700 uppercase tracking-wide">
                      {task.category}
                    </p>

                    <h3 className="text-lg font-bold text-[#123B2A] mt-2 break-words">
                      {task.title}
                    </h3>
                  </div>

                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full shrink-0 ${getPriorityStyle(task.priority)}`}
                  >
                    {task.priority}
                  </span>
                </div>

                <p className="text-sm text-gray-500 mt-3 min-h-10 whitespace-pre-wrap">
                  {task.description || "No description provided."}
                </p>

                <div className="flex justify-between items-center gap-3 mt-5 pt-4 border-t border-gray-100">
                  <div>
                    <p className="text-xs text-gray-400">Due date</p>
                    <p className="text-sm font-semibold text-gray-700 mt-1">
                      {formatDate(task.dueDate)}
                    </p>
                  </div>

                  <div>
                    <select
                      value={task.status}
                      onChange={(e) =>
                        handleStatusChange(task._id, e.target.value)
                      }
                      className={`text-xs font-semibold px-3 py-2 rounded-lg outline-none ${getStatusStyle(task.status)}`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 mt-5">
                  <button
                    onClick={() => handleEditTask(task)}
                    className="flex-1 bg-green-50 hover:bg-green-100 text-green-800 py-2.5 rounded-lg text-sm font-semibold transition"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDeleteTask(task._id)}
                    className="flex-1 bg-red-50 hover:bg-red-100 text-red-700 py-2.5 rounded-lg text-sm font-semibold transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Tasks;
