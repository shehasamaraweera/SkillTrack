import { useEffect, useMemo, useRef, useState } from "react";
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

  // Smooth scroll references
  const formRef = useRef(null);
  const [shouldScrollToForm, setShouldScrollToForm] = useState(false);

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

  // Scroll to the form after it becomes visible
  useEffect(() => {
    if (showForm && shouldScrollToForm && formRef.current) {
      formRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

      setShouldScrollToForm(false);
    }
  }, [showForm, shouldScrollToForm]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingTask(null);
    setShowForm(false);
  };

  const handleAddTask = () => {
    resetForm();
    setMessage("");
    setError("");
    setShouldScrollToForm(true);
    setShowForm(true);
  };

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
    setShouldScrollToForm(true);
    setShowForm(true);
  };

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

      resetForm();
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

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

  const handleStatusChange = async (id, status) => {
    try {
      setError("");

      const response = await API.put(`/api/tasks/${id}`, { status });

      setTasks((prev) =>
        prev.map((task) => (task._id === id ? response.data.task : task)),
      );

      setMessage("Task status updated!");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update status.");
    }
  };

  const isOverdue = (date, status) => {
    if (!date || status === "Completed") return false;

    const due = new Date(date);
    due.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return due < today;
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        task.title.toLowerCase().includes(searchText) ||
        (task.category || "").toLowerCase().includes(searchText) ||
        (task.description || "").toLowerCase().includes(searchText);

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

  const overdueTasks = tasks.filter((task) =>
    isOverdue(task.dueDate, task.status),
  ).length;

  const completionRate = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0;

  const highPriorityTasks = tasks.filter(
    (task) => task.priority === "High" && task.status !== "Completed",
  ).length;

  const getPriorityStyle = (priority) => {
    if (priority === "High") {
      return "bg-red-50 text-red-700 border-red-100";
    }

    if (priority === "Low") {
      return "bg-blue-50 text-blue-700 border-blue-100";
    }

    return "bg-amber-50 text-amber-700 border-amber-100";
  };

  const getStatusStyle = (status) => {
    if (status === "Completed") {
      return "bg-green-50 text-green-800 border-green-100";
    }

    if (status === "In Progress") {
      return "bg-blue-50 text-blue-700 border-blue-100";
    }

    return "bg-gray-100 text-gray-700 border-gray-200";
  };

  const formatDate = (date) => {
    if (!date) return "No date";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const statCards = [
    {
      title: "Total Tasks",
      value: tasks.length,
      subtitle: "All your activities",
      icon: "▤",
      color: "text-[#1B5E3B]",
      bg: "bg-green-50",
    },
    {
      title: "Pending",
      value: pendingTasks,
      subtitle: "Waiting to start",
      icon: "◷",
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "In Progress",
      value: inProgressTasks,
      subtitle: "Currently working",
      icon: "↗",
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Completed",
      value: completedTasks,
      subtitle: "Successfully finished",
      icon: "✓",
      color: "text-green-700",
      bg: "bg-green-50",
    },
  ];

  return (
    <div className="space-y-7 pb-10">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#123B2A] via-[#1B5E3B] to-[#28764D] p-7 md:p-9 text-white shadow-lg">
        <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full border-[35px] border-white/5" />
        <div className="absolute -right-4 -bottom-32 h-72 w-72 rounded-full bg-white/5" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div className="lg:col-span-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-green-100">
              <span className="h-2 w-2 rounded-full bg-green-300" />
              YOUR PRODUCTIVITY WORKSPACE
            </div>

            <h1 className="mt-5 text-3xl md:text-4xl font-bold tracking-tight">
              Task Manager
            </h1>

            <p className="mt-3 max-w-xl text-sm md:text-base leading-7 text-green-100/90">
              Organise your responsibilities, manage priorities, and make steady
              progress towards your goals.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                onClick={handleAddTask}
                className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#123B2A] shadow-md transition hover:-translate-y-1 hover:bg-green-50"
              >
                + Create New Task
              </button>

              <div className="rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-medium text-white">
                {tasks.length} Tasks Created
              </div>
            </div>
          </div>

          <div className="flex justify-center lg:justify-end">
            <div className="relative flex h-44 w-44 items-center justify-center rounded-full border-[12px] border-white/15 bg-white/5">
              <svg
                className="absolute inset-0 h-full w-full -rotate-90"
                viewBox="0 0 160 160"
              >
                <circle
                  cx="80"
                  cy="80"
                  r="68"
                  fill="none"
                  stroke="rgba(255,255,255,0.13)"
                  strokeWidth="9"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="68"
                  fill="none"
                  stroke="#C5F2D5"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={`${completionRate * 4.27} 427`}
                  className="transition-all duration-1000"
                />
              </svg>

              <div className="text-center">
                <p className="text-4xl font-bold">{completionRate}%</p>
                <p className="mt-1 text-xs font-medium text-green-100">
                  Completion
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MESSAGES */}
      {message && (
        <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-100">
            ✓
          </span>
          {message}
          <button
            onClick={() => setMessage("")}
            className="ml-auto text-green-700"
          >
            ✕
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span className="font-bold">!</span>
          {error}
          <button onClick={() => setError("")} className="ml-auto">
            ✕
          </button>
        </div>
      )}

      {/* STATISTICS */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#123B2A]">Task Overview</h2>
            <p className="mt-1 text-sm text-gray-500">
              A quick look at your productivity.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((stat, index) => (
            <div
              key={stat.title}
              className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {stat.title}
                  </p>
                  <h3 className={`mt-3 text-3xl font-bold ${stat.color}`}>
                    {stat.value}
                  </h3>
                </div>

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${stat.bg} ${stat.color} transition group-hover:scale-110`}
                >
                  {stat.icon}
                </div>
              </div>

              <p className="mt-4 text-xs text-gray-400">{stat.subtitle}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PRODUCTIVITY INSIGHTS */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#123B2A]">
                Productivity Progress
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Your overall task completion.
              </p>
            </div>
            <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-bold text-green-800">
              {completionRate}%
            </span>
          </div>

          <div className="mt-7 h-3 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#1B5E3B] to-[#65A77B] transition-all duration-1000"
              style={{ width: `${completionRate}%` }}
            />
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <div>
              <p className="text-2xl font-bold text-[#123B2A]">
                {completedTasks}
              </p>
              <p className="mt-1 text-xs text-gray-500">Completed</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-600">
                {pendingTasks}
              </p>
              <p className="mt-1 text-xs text-gray-500">Pending</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">
                {inProgressTasks}
              </p>
              <p className="mt-1 text-xs text-gray-500">In Progress</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#123B2A]">Attention Needed</h2>
          <p className="mt-1 text-sm text-gray-500">
            Tasks that may need your focus.
          </p>

          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between rounded-xl bg-red-50 p-4">
              <div>
                <p className="text-sm font-semibold text-red-800">
                  Overdue Tasks
                </p>
                <p className="mt-1 text-xs text-red-600">Past their due date</p>
              </div>
              <span className="text-2xl font-bold text-red-700">
                {overdueTasks}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-amber-50 p-4">
              <div>
                <p className="text-sm font-semibold text-amber-800">
                  High Priority
                </p>
                <p className="mt-1 text-xs text-amber-700">Still unfinished</p>
              </div>
              <span className="text-2xl font-bold text-amber-700">
                {highPriorityTasks}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* CREATE / EDIT FORM */}
      {showForm && (
        <section
          ref={formRef}
          className="scroll-mt-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-lg"
        >
          <div className="flex items-center justify-between bg-gradient-to-r from-[#123B2A] to-[#1B5E3B] p-6 text-white">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-green-200">
                Task Workspace
              </p>
              <h2 className="mt-1 text-xl font-bold">
                {editingTask ? "Edit Task" : "Create a New Task"}
              </h2>
            </div>

            <button
              type="button"
              onClick={resetForm}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-lg transition hover:bg-white/20"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 p-6 md:p-8">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Task Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Complete React assignment"
                  required
                  maxLength={100}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition focus:border-[#1B5E3B] focus:bg-white focus:ring-4 focus:ring-green-50"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Add some details about this task..."
                  rows="4"
                  className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition focus:border-[#1B5E3B] focus:bg-white focus:ring-4 focus:ring-green-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Category
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-[#1B5E3B] focus:ring-4 focus:ring-green-50"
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
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Priority
                </label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-[#1B5E3B] focus:ring-4 focus:ring-green-50"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Due Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="dueDate"
                  value={formData.dueDate}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-[#1B5E3B] focus:ring-4 focus:ring-green-50"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-5">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-[#1B5E3B] px-7 py-3 font-semibold text-white shadow-md transition hover:bg-[#123B2A] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting
                  ? "Saving..."
                  : editingTask
                    ? "Save Changes"
                    : "Create Task"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl bg-gray-100 px-7 py-3 font-semibold text-gray-700 transition hover:bg-gray-200"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* FILTERS */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#123B2A]">
              Find Your Tasks
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Search and filter your activities.
            </p>
          </div>

          <button
            onClick={() => {
              setSearch("");
              setStatusFilter("All");
              setPriorityFilter("All");
            }}
            className="text-left text-sm font-semibold text-[#1B5E3B] hover:underline"
          >
            Clear Filters
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              ⌕
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, description..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 outline-none transition focus:border-[#1B5E3B] focus:bg-white"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-[#1B5E3B]"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-[#1B5E3B]"
          >
            <option value="All">All Priorities</option>
            <option value="Low">Low Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="High">High Priority</option>
          </select>
        </div>
      </section>

      {/* TASK LIST */}
      <section>
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#123B2A]">Your Tasks</h2>
            <p className="mt-1 text-sm text-gray-500">
              Manage your daily activities.
            </p>
          </div>

          <span className="w-fit rounded-full bg-green-50 px-4 py-2 text-xs font-bold text-green-800">
            {filteredTasks.length} RESULTS
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-2xl border border-gray-100 bg-white p-6"
              >
                <div className="h-4 w-24 rounded bg-gray-200" />
                <div className="mt-4 h-6 w-2/3 rounded bg-gray-200" />
                <div className="mt-4 h-4 w-full rounded bg-gray-100" />
                <div className="mt-2 h-4 w-3/4 rounded bg-gray-100" />
                <div className="mt-7 h-10 rounded bg-gray-100" />
              </div>
            ))}
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-green-200 bg-white px-6 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-green-50 text-4xl">
              📝
            </div>

            <h3 className="mt-5 text-xl font-bold text-[#123B2A]">
              {tasks.length === 0
                ? "Your task list is empty"
                : "No matching tasks"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              {tasks.length === 0
                ? "Start organising your work by creating your first task."
                : "Try changing your search or filters to find your tasks."}
            </p>

            {tasks.length === 0 && (
              <button
                onClick={handleAddTask}
                className="mt-6 rounded-xl bg-[#1B5E3B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#123B2A]"
              >
                + Create Your First Task
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredTasks.map((task) => {
              const overdue = isOverdue(task.dueDate, task.status);

              return (
                <article
                  key={task._id}
                  className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-green-100 hover:shadow-xl"
                >
                  <div
                    className={`absolute left-0 top-0 h-full w-1 ${
                      task.priority === "High"
                        ? "bg-red-400"
                        : task.priority === "Low"
                          ? "bg-blue-400"
                          : "bg-amber-400"
                    }`}
                  />

                  <div className="pl-2">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-green-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1B5E3B]">
                            {task.category || "General"}
                          </span>

                          {overdue && (
                            <span className="rounded-lg bg-red-50 px-3 py-1 text-[11px] font-bold text-red-700">
                              OVERDUE
                            </span>
                          )}
                        </div>

                        <h3 className="mt-3 break-words text-lg font-bold text-[#123B2A] transition group-hover:text-[#1B5E3B]">
                          {task.title}
                        </h3>
                      </div>

                      <span
                        className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold ${getPriorityStyle(task.priority)}`}
                      >
                        {task.priority} Priority
                      </span>
                    </div>

                    <p className="mt-3 min-h-10 whitespace-pre-wrap break-words text-sm leading-6 text-gray-500">
                      {task.description || "No description provided."}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gray-50 p-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                            overdue
                              ? "bg-red-100 text-red-700"
                              : "bg-white text-[#1B5E3B]"
                          }`}
                        >
                          ◷
                        </div>

                        <div>
                          <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
                            Due Date
                          </p>
                          <p
                            className={`mt-1 text-sm font-semibold ${overdue ? "text-red-700" : "text-gray-700"}`}
                          >
                            {formatDate(task.dueDate)}
                          </p>
                        </div>
                      </div>

                      <select
                        value={task.status}
                        onChange={(e) =>
                          handleStatusChange(task._id, e.target.value)
                        }
                        className={`max-w-[145px] rounded-lg border px-3 py-2 text-xs font-bold outline-none transition focus:ring-2 focus:ring-green-100 ${getStatusStyle(task.status)}`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>

                    <div className="mt-5 flex gap-3 border-t border-gray-100 pt-4">
                      <button
                        onClick={() => handleEditTask(task)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-50 py-3 text-sm font-semibold text-[#1B5E3B] transition hover:bg-green-100"
                      >
                        <span>✎</span> Edit Task
                      </button>

                      <button
                        onClick={() => handleDeleteTask(task._id)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-50 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                      >
                        <span>⌫</span> Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* FOOTER INSIGHT */}
      {!loading && tasks.length > 0 && (
        <section className="rounded-2xl border border-green-100 bg-gradient-to-r from-green-50 to-white p-5 md:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#1B5E3B]">
                Keep Moving Forward
              </p>
              <h3 className="mt-2 text-lg font-bold text-[#123B2A]">
                {completionRate === 100
                  ? "Excellent work! All tasks are complete."
                  : overdueTasks > 0
                    ? "You have overdue tasks that need attention."
                    : "Every completed task brings you closer to your goals."}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {completedTasks} of {tasks.length} tasks completed so far.
              </p>
            </div>

            <button
              onClick={() => {
                setStatusFilter("Pending");
                setPriorityFilter("All");
                setSearch("");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="shrink-0 rounded-xl border border-green-200 bg-white px-5 py-3 text-sm font-semibold text-[#1B5E3B] transition hover:bg-green-50"
            >
              View Pending Tasks →
            </button>
          </div>
        </section>
      )}
    </div>
  );
};

export default Tasks;
