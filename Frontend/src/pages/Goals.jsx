import { useEffect, useState } from "react";
import API from "../services/api";

const initialForm = {
  title: "",
  description: "",
  category: "",
  targetDate: "",
};

const getDeadlineStatus = (targetDate, status) => {
  if (status === "Completed") {
    return { label: "Completed", style: "bg-green-100 text-green-800" };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const deadline = new Date(targetDate);
  deadline.setHours(0, 0, 0, 0);

  const remainingDays = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));

  if (remainingDays < 0) {
    return { label: "Overdue", style: "bg-red-100 text-red-700" };
  }

  if (remainingDays <= 3) {
    return {
      label: "Due Soon",
      style: "bg-amber-100 text-amber-800",
    };
  }

  return { label: "On Track", style: "bg-green-100 text-green-800" };
};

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

  // Handle form changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Create goal
  // Create or update a learning goal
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

        setMessage("Your learning goal was created successfully!");
        await fetchGoals();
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

  // Save progress to backend
  const handleProgressUpdate = async (goalId, progress) => {
    let status = "Not Started";

    if (progress === 100) {
      status = "Completed";
    } else if (progress > 0) {
      status = "In Progress";
    }

    setSavingGoal(goalId);
    setMessage("");

    try {
      const response = await API.put(`/api/goals/${goalId}`, {
        progress,
        status,
      });

      setGoals((previousGoals) =>
        previousGoals.map((goal) =>
          goal._id === goalId ? response.data.goal : goal,
        ),
      );

      setMessage("Progress updated successfully!");
      setMessageType("success");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to update progress.");
      setMessageType("error");

      fetchGoals();
    } finally {
      setSavingGoal(null);
    }
  };

  // Open goal details for editing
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
  };

  // Delete goal
  const handleDeleteGoal = async (goalId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this goal?",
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

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-green-700">
            Learning Workspace
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-green-950">
            Learning Goals
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Set targets, stay focused, and measure your progress.
          </p>
        </div>

        <button
          onClick={() => {
            setShowForm(!showForm);
            setMessage("");
          }}
          className="rounded-xl bg-green-800 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-900"
        >
          {showForm ? "Close Form" : "+ Create Goal"}
        </button>
      </div>

      {/* Messages */}
      {message && (
        <div
          role="status"
          className={`mb-6 rounded-xl border p-4 text-sm font-medium ${
            messageType === "success"
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {message}
        </div>
      )}

      {/* Create Goal Form */}
      {showForm && (
        <div className="mb-9 rounded-2xl border border-green-100 bg-white p-6 shadow-sm md:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-green-950">
              {editingGoal ? "Edit Learning Goal" : "Create a New Goal"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Define what you want to learn and set a target date.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Goal Title *
              </label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Example: Master React.js"
                required
                className="form-input"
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
                placeholder="What do you want to achieve?"
                rows="3"
                className="form-input resize-none"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Category *
                </label>

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="form-input"
                >
                  <option value="">Select Category</option>
                  <option value="Web Development">Web Development</option>
                  <option value="Programming">Programming</option>
                  <option value="Database">Database</option>
                  <option value="Mobile Development">Mobile Development</option>
                  <option value="AI & Machine Learning">
                    AI & Machine Learning
                  </option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Target Date *
                </label>

                <input
                  type="date"
                  name="targetDate"
                  value={formData.targetDate}
                  onChange={handleChange}
                  min={new Date().toISOString().split("T")[0]}
                  required
                  className="form-input"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-green-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting
                  ? "Saving..."
                  : editingGoal
                    ? "Update Goal"
                    : "Save Goal"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingGoal(null);
                  setFormData(initialForm);
                }}
                className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Goal List Header */}
      <div className="mb-5 flex items-end justify-between">
        <div>
          <h2 className="text-xl font-bold text-green-950">
            My Learning Goals
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {goals.length} {goals.length === 1 ? "goal" : "goals"} in your
            workspace
          </p>
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="rounded-2xl border border-green-100 bg-white p-12 text-center">
          <p className="text-sm font-medium text-slate-500">
            Loading your goals...
          </p>
        </div>
      ) : goals.length === 0 ? (
        /* Empty State */
        <div className="rounded-2xl border border-green-100 bg-white px-6 py-14 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-3xl">
            🎯
          </div>

          <h3 className="text-xl font-bold text-green-950">
            No learning goals yet
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
            Start your learning journey by creating your first goal.
          </p>

          <button
            onClick={() => setShowForm(true)}
            className="mt-6 rounded-xl bg-green-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
          >
            Create Your First Goal
          </button>
        </div>
      ) : (
        /* Goal Cards */
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {goals.map((goal) => {
            const progress = Number(goal.progress) || 0;
            const deadlineStatus = getDeadlineStatus(
              goal.targetDate,
              goal.status,
            );

            return (
              <div
                key={goal._id}
                className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                {/* Category and Deadline */}
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-800">
                    {goal.category}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${deadlineStatus.style}`}
                  >
                    {deadlineStatus.label}
                  </span>
                </div>

                <p className="mb-4 text-xs text-slate-400">
                  Due: {new Date(goal.targetDate).toLocaleDateString()}
                </p>

                {/* Goal Details */}
                <h3 className="text-lg font-bold text-slate-800">
                  {goal.title}
                </h3>

                <p className="mt-2 min-h-10 text-sm leading-6 text-slate-500">
                  {goal.description || "No description provided."}
                </p>

                {/* Progress */}
                <div className="mt-6 rounded-xl bg-[#f7faf7] p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-600">
                      Learning Progress
                    </span>

                    <span className="text-lg font-bold text-green-800">
                      {progress}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-green-100">
                    <div
                      className="h-full rounded-full bg-green-700 transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="mt-5">
                    <div className="mb-3 flex justify-between">
                      <label
                        htmlFor={`progress-${goal._id}`}
                        className="text-xs font-medium text-slate-500"
                      >
                        Adjust progress
                      </label>

                      <span className="text-xs text-green-800">
                        {savingGoal === goal._id ? "Saving..." : "0–100%"}
                      </span>
                    </div>

                    <input
                      id={`progress-${goal._id}`}
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      defaultValue={progress}
                      disabled={savingGoal === goal._id}
                      onChange={(e) => {
                        const value = Number(e.target.value);
                        e.target.style.setProperty("--progress", `${value}%`);
                        const output = document.getElementById(
                          `value-${goal._id}`,
                        );
                        if (output) output.textContent = `${value}%`;
                      }}
                      onPointerUp={(e) => {
                        const value = Number(e.currentTarget.value);
                        if (value !== progress) {
                          handleProgressUpdate(goal._id, value);
                        }
                      }}
                      onKeyUp={(e) => {
                        if (e.key.startsWith("Arrow")) {
                          const value = Number(e.currentTarget.value);
                          if (value !== progress) {
                            handleProgressUpdate(goal._id, value);
                          }
                        }
                      }}
                      className="progress-slider"
                      style={{ "--progress": `${progress}%` }}
                    />

                    <p
                      id={`value-${goal._id}`}
                      className="mt-2 text-right text-xs font-semibold text-green-800"
                    >
                      {progress}%
                    </p>
                  </div>
                </div>

                {/* Status */}
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-sm font-medium text-slate-500">
                    Status
                  </span>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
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
                <div className="mt-5 flex gap-3">
                  <button
                    onClick={() => handleEditGoal(goal)}
                    className="flex-1 rounded-xl border border-green-200 py-2.5 text-sm font-semibold text-green-800 transition hover:bg-green-50"
                  >
                    Edit Goal
                  </button>

                  <button
                    onClick={() => handleDeleteGoal(goal._id)}
                    className="flex-1 rounded-xl border border-red-100 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    Delete Goal
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Goals;
