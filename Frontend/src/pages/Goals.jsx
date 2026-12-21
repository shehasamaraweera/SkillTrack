import { useEffect, useMemo, useRef, useState } from "react";
import API from "../services/api";

const initialForm = {
  title: "",
  description: "",
  category: "",
  targetDate: "",
};

const categories = [
  "Web Development",
  "Programming",
  "Database",
  "Mobile Development",
  "AI & Machine Learning",
  "Other",
];

const todayString = new Date().toISOString().split("T")[0];

const getDeadlineStatus = (targetDate, status) => {
  if (status === "Completed") {
    return {
      label: "Completed",
      color: "bg-green-100 text-green-800",
      icon: "✓",
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const deadline = new Date(targetDate);
  deadline.setHours(0, 0, 0, 0);

  const remainingDays = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));

  if (remainingDays < 0) {
    return {
      label: "Overdue",
      color: "bg-red-50 text-red-700",
      icon: "!",
    };
  }

  if (remainingDays <= 3) {
    return {
      label: remainingDays === 0 ? "Due Today" : "Due Soon",
      color: "bg-amber-50 text-amber-700",
      icon: "◷",
    };
  }

  return {
    label: "On Track",
    color: "bg-emerald-50 text-emerald-700",
    icon: "✓",
  };
};

const formatDate = (date) => {
  if (!date) return "No date";

  return new Date(date).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getProgressColor = (progress) => {
  if (progress === 100) return "bg-green-600";
  if (progress >= 60) return "bg-emerald-600";
  if (progress >= 30) return "bg-lime-600";
  return "bg-amber-500";
};

const StatCard = ({ icon, title, value, subtitle, accent }) => (
  <div className="group rounded-2xl border border-green-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className="mt-3 text-3xl font-bold tracking-tight text-green-950">
          {value}
        </h3>
        <p className="mt-2 text-xs text-slate-400">{subtitle}</p>
      </div>

      <div
        className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl transition duration-300 group-hover:scale-110 ${accent}`}
      >
        {icon}
      </div>
    </div>
  </div>
);

const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savingGoal, setSavingGoal] = useState(null);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [formData, setFormData] = useState(initialForm);
  const [editingGoal, setEditingGoal] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [progressDrafts, setProgressDrafts] = useState({});

  // Smooth scroll reference
  const formRef = useRef(null);
  const [shouldScrollToForm, setShouldScrollToForm] = useState(false);

  // Fetch learning goals
  const fetchGoals = async () => {
    try {
      const response = await API.get("/api/goals");
      setGoals(response.data);
    } catch (error) {
      setMessage("Failed to load learning goals.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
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

  // Calculate dashboard statistics
  const stats = useMemo(() => {
    const total = goals.length;

    const completed = goals.filter(
      (goal) => goal.status === "Completed",
    ).length;

    const inProgress = goals.filter(
      (goal) => goal.status === "In Progress",
    ).length;

    const overdue = goals.filter((goal) => {
      if (goal.status === "Completed") return false;

      const deadline = new Date(goal.targetDate);
      deadline.setHours(0, 0, 0, 0);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      return deadline < today;
    }).length;

    const averageProgress = total
      ? Math.round(
          goals.reduce((sum, goal) => sum + (Number(goal.progress) || 0), 0) /
            total,
        )
      : 0;

    return {
      total,
      completed,
      inProgress,
      overdue,
      averageProgress,
    };
  }, [goals]);

  // Search and filter goals
  const filteredGoals = useMemo(() => {
    return goals.filter((goal) => {
      const matchesSearch =
        goal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (goal.description || "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase());

      const matchesCategory =
        categoryFilter === "All" || goal.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" || goal.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [goals, searchTerm, categoryFilter, statusFilter]);

  // Handle form changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Open create form
  const openCreateForm = () => {
    setEditingGoal(null);
    setFormData(initialForm);
    setShowForm(true);
    setMessage("");
    setShouldScrollToForm(true);
  };

  // Create or update a goal
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSubmitting(true);
    setMessage("");

    try {
      if (editingGoal) {
        const response = await API.put(
          `/api/goals/${editingGoal._id}`,
          formData,
        );

        setGoals((previousGoals) =>
          previousGoals.map((goal) =>
            goal._id === editingGoal._id ? response.data.goal : goal,
          ),
        );

        setMessage("Learning goal updated successfully!");
      } else {
        await API.post("/api/goals", formData);

        await fetchGoals();
        setMessage("Your learning goal was created successfully!");
      }

      setMessageType("success");
      setFormData(initialForm);
      setEditingGoal(null);
      setShowForm(false);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to save learning goal.",
      );
      setMessageType("error");
    } finally {
      setSubmitting(false);
    }
  };

  // Open a goal for editing
  const handleEditGoal = (goal) => {
    setEditingGoal(goal);

    setFormData({
      title: goal.title,
      description: goal.description || "",
      category: goal.category,
      targetDate: new Date(goal.targetDate).toISOString().split("T")[0],
    });

    setShowForm(true);
    setMessage("");
    setShouldScrollToForm(true);
  };

  // Delete goal
  const handleDeleteGoal = async (goalId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this learning goal?",
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/api/goals/${goalId}`);

      setGoals((previousGoals) =>
        previousGoals.filter((goal) => goal._id !== goalId),
      );

      setMessage("Goal deleted successfully!");
      setMessageType("success");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to delete goal.");
      setMessageType("error");
    }
  };

  // Update local progress preview
  const handleProgressChange = (goalId, value) => {
    setProgressDrafts((previous) => ({
      ...previous,
      [goalId]: Number(value),
    }));
  };

  // Save progress to backend
  const handleProgressUpdate = async (goal) => {
    const progress = progressDrafts[goal._id] ?? Number(goal.progress) ?? 0;

    let status = "Not Started";

    if (progress === 100) {
      status = "Completed";
    } else if (progress > 0) {
      status = "In Progress";
    }

    setSavingGoal(goal._id);
    setMessage("");

    try {
      const response = await API.put(`/api/goals/${goal._id}`, {
        progress,
        status,
      });

      setGoals((previousGoals) =>
        previousGoals.map((item) =>
          item._id === goal._id ? response.data.goal : item,
        ),
      );

      setProgressDrafts((previous) => {
        const updated = { ...previous };
        delete updated[goal._id];
        return updated;
      });

      setMessage("Progress updated successfully!");
      setMessageType("success");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to update progress.");
      setMessageType("error");
    } finally {
      setSavingGoal(null);
    }
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingGoal(null);
    setFormData(initialForm);
  };

  return (
    <div className="w-full space-y-8 pb-10">
      {/* PAGE HEADER */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#123B2A] via-[#18583A] to-[#24734B] p-7 text-white shadow-xl md:p-9">
        <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/5 blur-2xl" />
        <div className="absolute -bottom-24 right-1/3 h-52 w-52 rounded-full bg-emerald-300/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-50">
              <span className="h-2 w-2 rounded-full bg-green-300" />
              YOUR LEARNING WORKSPACE
            </div>

            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              Learning Goals
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-7 text-green-50/80 md:text-base">
              Turn your ambitions into clear targets. Keep track of what you are
              learning and make steady progress every day.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-green-50/80">
              <span className="flex items-center gap-2">
                <span className="text-lg">🎯</span>
                {stats.total} Total Goals
              </span>

              <span className="h-1 w-1 rounded-full bg-green-200/70" />

              <span className="flex items-center gap-2">
                <span className="text-lg">🏆</span>
                {stats.completed} Completed
              </span>
            </div>
          </div>

          <button
            onClick={() => {
              if (showForm) {
                cancelForm();
              } else {
                openCreateForm();
              }
            }}
            className="flex shrink-0 items-center justify-center gap-3 rounded-2xl bg-white px-6 py-4 text-sm font-bold text-green-900 shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-green-50 hover:shadow-xl"
          >
            <span className="text-xl">{showForm ? "×" : "+"}</span>
            {showForm ? "Close Form" : "Create New Goal"}
          </button>
        </div>

        {/* Decorative circles */}
        <div className="absolute bottom-5 right-8 hidden h-24 w-24 items-center justify-center rounded-full border border-white/10 bg-white/5 text-4xl opacity-40 md:flex">
          🎯
        </div>
      </section>

      {/* MESSAGE */}
      {message && (
        <div
          role="status"
          className={`flex items-center justify-between gap-4 rounded-2xl border p-4 text-sm font-medium ${
            messageType === "success"
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="text-lg">
              {messageType === "success" ? "✓" : "!"}
            </span>
            {message}
          </div>

          <button
            onClick={() => setMessage("")}
            className="rounded-lg px-2 py-1 text-lg opacity-60 transition hover:bg-black/5 hover:opacity-100"
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-green-950">Goal Overview</h2>
            <p className="mt-1 text-sm text-slate-500">
              A quick look at your learning journey.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon="🎯"
            title="Total Goals"
            value={stats.total}
            subtitle="All your learning targets"
            accent="bg-green-50 text-green-800"
          />

          <StatCard
            icon="🏆"
            title="Completed"
            value={stats.completed}
            subtitle="Goals successfully achieved"
            accent="bg-emerald-50 text-emerald-700"
          />

          <StatCard
            icon="📚"
            title="In Progress"
            value={stats.inProgress}
            subtitle="Goals you are currently working on"
            accent="bg-lime-50 text-lime-700"
          />

          <StatCard
            icon="⏰"
            title="Overdue"
            value={stats.overdue}
            subtitle="Goals that passed their deadline"
            accent="bg-amber-50 text-amber-700"
          />
        </div>
      </section>

      {/* OVERALL PROGRESS */}
      <section className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm md:p-7">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold text-green-700">
              OVERALL PERFORMANCE
            </p>

            <h2 className="mt-2 text-xl font-bold text-green-950">
              Your learning progress
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Average progress across all your learning goals.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-green-50 p-1.5">
              <div
                className="flex h-full w-full items-center justify-center rounded-full bg-white text-lg font-bold text-green-800"
                style={{
                  boxShadow: `inset 0 0 0 5px #dcebe0`,
                  background: `conic-gradient(#1b6b43 ${stats.averageProgress * 3.6}deg, #e6f0e8 0deg)`,
                }}
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white">
                  {stats.averageProgress}%
                </span>
              </div>
            </div>

            <div>
              <p className="text-2xl font-bold text-green-950">
                {stats.averageProgress}%
              </p>
              <p className="text-xs text-slate-500">Average completion</p>
            </div>
          </div>
        </div>

        <div className="mt-6 h-3 overflow-hidden rounded-full bg-green-50">
          <div
            className="h-full rounded-full bg-gradient-to-r from-green-700 to-emerald-400 transition-all duration-700"
            style={{ width: `${stats.averageProgress}%` }}
          />
        </div>

        <div className="mt-3 flex justify-between text-xs text-slate-400">
          <span>Getting started</span>
          <span>Goal achievement</span>
        </div>
      </section>

      {/* CREATE / EDIT FORM */}
      {showForm && (
        <section
          ref={formRef}
          className="scroll-mt-6 animate-[fadeIn_0.3s_ease-out] overflow-hidden rounded-2xl border border-green-100 bg-white shadow-lg"
        >
          <div className="flex items-center justify-between border-b border-green-50 bg-green-50/60 px-6 py-5 md:px-8">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl">✏️</span>
                <h2 className="text-xl font-bold text-green-950">
                  {editingGoal ? "Edit Learning Goal" : "Create a New Goal"}
                </h2>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Add the details and set a target for your learning journey.
              </p>
            </div>

            <button
              onClick={cancelForm}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-xl text-slate-400 transition hover:bg-red-50 hover:text-red-600"
              aria-label="Close form"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 p-6 md:p-8">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Goal Title <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Example: Master React.js"
                required
                maxLength={100}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe what you want to learn and why it matters..."
                rows="4"
                maxLength={500}
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {formData.description.length}/500 characters
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Category <span className="text-red-500">*</span>
                </label>

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Target Date <span className="text-red-500">*</span>
                </label>

                <input
                  type="date"
                  name="targetDate"
                  value={formData.targetDate}
                  onChange={handleChange}
                  min={editingGoal ? undefined : todayString}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-green-800 px-7 py-3 text-sm font-bold text-white shadow-md transition hover:bg-green-900 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting
                  ? "Saving..."
                  : editingGoal
                    ? "Save Changes"
                    : "Create Learning Goal"}
              </button>

              <button
                type="button"
                onClick={cancelForm}
                className="rounded-xl border border-slate-200 px-7 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* GOALS LIST */}
      <section>
        <div className="mb-5 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <h2 className="text-xl font-bold text-green-950">
              My Learning Goals
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage your targets and track your achievements.
            </p>
          </div>

          <span className="w-fit rounded-full bg-green-50 px-4 py-2 text-xs font-semibold text-green-800">
            {filteredGoals.length} of {goals.length} goals
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="mb-6 rounded-2xl border border-green-100 bg-white p-4 shadow-sm">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="relative md:col-span-1">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                ⌕
              </span>

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search your goals..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 outline-none transition focus:border-green-600 focus:ring-4 focus:ring-green-100"
            >
              <option value="All">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 outline-none transition focus:border-green-600 focus:ring-4 focus:ring-green-100"
            >
              <option value="All">All Statuses</option>
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {(searchTerm ||
            categoryFilter !== "All" ||
            statusFilter !== "All") && (
            <button
              onClick={() => {
                setSearchTerm("");
                setCategoryFilter("All");
                setStatusFilter("All");
              }}
              className="mt-3 text-xs font-semibold text-green-700 transition hover:text-green-950"
            >
              ✕ Clear all filters
            </button>
          )}
        </div>

        {/* LOADING STATE */}
        {loading ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-2xl border border-green-100 bg-white p-6"
              >
                <div className="h-5 w-24 rounded-full bg-green-100" />
                <div className="mt-6 h-6 w-3/4 rounded-lg bg-slate-100" />
                <div className="mt-3 h-4 w-full rounded bg-slate-100" />
                <div className="mt-2 h-4 w-2/3 rounded bg-slate-100" />
                <div className="mt-8 h-3 rounded-full bg-green-50" />
                <div className="mt-8 h-10 rounded-xl bg-slate-100" />
              </div>
            ))}
          </div>
        ) : goals.length === 0 ? (
          /* EMPTY STATE */
          <div className="rounded-3xl border border-dashed border-green-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-green-50 text-4xl">
              🎯
            </div>

            <h3 className="mt-6 text-xl font-bold text-green-950">
              Your learning journey starts here
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              You haven't created any learning goals yet. Set your first target
              and start building new skills.
            </p>

            <button
              onClick={openCreateForm}
              className="mt-6 rounded-xl bg-green-800 px-7 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-1 hover:bg-green-900"
            >
              + Create Your First Goal
            </button>
          </div>
        ) : filteredGoals.length === 0 ? (
          /* NO SEARCH RESULTS */
          <div className="rounded-2xl border border-green-100 bg-white px-6 py-14 text-center">
            <div className="text-4xl">🔎</div>

            <h3 className="mt-4 text-lg font-bold text-green-950">
              No matching goals found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try another search term or change your filters.
            </p>

            <button
              onClick={() => {
                setSearchTerm("");
                setCategoryFilter("All");
                setStatusFilter("All");
              }}
              className="mt-5 text-sm font-semibold text-green-700 hover:text-green-950"
            >
              Clear filters
            </button>
          </div>
        ) : (
          /* GOAL CARDS */
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredGoals.map((goal) => {
              const progress = Math.min(
                100,
                Math.max(0, Number(goal.progress) || 0),
              );

              const currentProgress = progressDrafts[goal._id] ?? progress;

              const deadline = getDeadlineStatus(goal.targetDate, goal.status);

              const hasChanges = currentProgress !== progress;

              return (
                <article
                  key={goal._id}
                  className="group flex flex-col rounded-2xl border border-green-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-xl md:p-6"
                >
                  {/* CARD HEADER */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="max-w-[65%] truncate rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-800">
                      {goal.category}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${deadline.color}`}
                    >
                      {deadline.icon} {deadline.label}
                    </span>
                  </div>

                  {/* DATE */}
                  <div className="mt-5 flex items-center gap-2 text-xs text-slate-400">
                    <span>📅</span>
                    Target: {formatDate(goal.targetDate)}
                  </div>

                  {/* TITLE AND DESCRIPTION */}
                  <h3 className="mt-3 min-h-[3.5rem] text-lg font-bold leading-7 text-green-950 transition group-hover:text-green-700">
                    {goal.title}
                  </h3>

                  <p className="mt-2 min-h-[3rem] text-sm leading-6 text-slate-500">
                    {goal.description || "No description provided."}
                  </p>

                  {/* PROGRESS SECTION */}
                  <div className="mt-6 rounded-2xl bg-[#F5F9F5] p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-600">
                        Learning Progress
                      </span>

                      <span className="text-xl font-bold text-green-800">
                        {currentProgress}%
                      </span>
                    </div>

                    <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-green-100">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${getProgressColor(currentProgress)}`}
                        style={{ width: `${currentProgress}%` }}
                      />
                    </div>

                    {goal.status !== "Completed" && (
                      <div className="mt-5">
                        <div className="mb-2 flex justify-between">
                          <label
                            htmlFor={`progress-${goal._id}`}
                            className="text-xs font-medium text-slate-500"
                          >
                            Update progress
                          </label>

                          <span className="text-xs font-semibold text-green-800">
                            {currentProgress}%
                          </span>
                        </div>

                        <input
                          id={`progress-${goal._id}`}
                          type="range"
                          min="0"
                          max="100"
                          step="5"
                          value={currentProgress}
                          disabled={savingGoal === goal._id}
                          onChange={(e) =>
                            handleProgressChange(goal._id, e.target.value)
                          }
                          className="h-2 w-full cursor-pointer accent-green-700 disabled:cursor-not-allowed"
                        />

                        <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                          <span>0%</span>
                          <span>50%</span>
                          <span>100%</span>
                        </div>

                        {hasChanges && (
                          <button
                            onClick={() => handleProgressUpdate(goal)}
                            disabled={savingGoal === goal._id}
                            className="mt-4 w-full rounded-lg bg-green-800 py-2.5 text-xs font-bold text-white transition hover:bg-green-900 disabled:opacity-60"
                          >
                            {savingGoal === goal._id
                              ? "Saving Progress..."
                              : "Save Progress"}
                          </button>
                        )}
                      </div>
                    )}

                    {goal.status === "Completed" && (
                      <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-green-700">
                        <span>✓</span>
                        Goal successfully completed
                      </div>
                    )}
                  </div>

                  {/* STATUS */}
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs font-medium text-slate-500">
                      Current Status
                    </span>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        goal.status === "Completed"
                          ? "bg-green-100 text-green-800"
                          : goal.status === "In Progress"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {goal.status}
                    </span>
                  </div>

                  {/* ACTION BUTTONS */}
                  <div className="mt-auto flex gap-3 pt-5">
                    <button
                      onClick={() => handleEditGoal(goal)}
                      className="flex-1 rounded-xl border border-green-200 py-2.5 text-xs font-bold text-green-800 transition hover:bg-green-50"
                    >
                      ✏️ Edit
                    </button>

                    <button
                      onClick={() => handleDeleteGoal(goal._id)}
                      className="flex-1 rounded-xl border border-red-100 py-2.5 text-xs font-bold text-red-600 transition hover:border-red-200 hover:bg-red-50"
                    >
                      🗑 Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* BOTTOM MOTIVATION */}
      {!loading && goals.length > 0 && (
        <section className="relative overflow-hidden rounded-2xl border border-green-100 bg-gradient-to-r from-green-50 to-white p-6 md:p-8">
          <div className="relative z-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-green-700">
                Keep Moving Forward
              </p>

              <h3 className="mt-2 text-xl font-bold text-green-950">
                Every small step counts.
              </h3>

              <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">
                Stay consistent with your learning goals. Your progress today
                builds the skills you will need tomorrow.
              </p>
            </div>

            <div className="text-5xl opacity-80">🌱</div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Goals;
