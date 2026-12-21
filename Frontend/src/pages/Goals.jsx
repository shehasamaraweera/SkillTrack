import { useEffect, useState } from "react";
import API from "../services/api";

const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    targetDate: "",
  });

  // Fetch all learning goals
  const fetchGoals = async () => {
    try {
      const response = await API.get("/api/goals");
      setGoals(response.data);
    } catch (error) {
      console.error("Failed to fetch goals:", error);
      setMessage("Failed to load learning goals.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  // Handle form inputs
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Create a new goal
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await API.post("/api/goals", formData);

      setMessage("Goal created successfully!");
      setMessageType("success");

      setFormData({
        title: "",
        description: "",
        category: "",
        targetDate: "",
      });

      setShowForm(false);
      fetchGoals();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to create goal.");
      setMessageType("error");
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f8f5] p-6 md:p-8">
      {/* Page Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-semibold text-green-700">
            YOUR LEARNING SPACE
          </p>

          <h1 className="text-3xl font-bold text-green-900">Learning Goals</h1>

          <p className="mt-2 text-sm text-slate-500">
            Set your goals and track your learning progress.
          </p>
        </div>

        <button
          onClick={() => {
            setShowForm(!showForm);
            setMessage("");
          }}
          className="rounded-xl bg-green-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
        >
          {showForm ? "Close Form" : "+ Create Goal"}
        </button>
      </div>

      {/* Success / Error Message */}
      {message && (
        <div
          className={`mb-6 rounded-xl p-4 text-sm font-medium ${
            messageType === "success"
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-700"
          }`}
        >
          {message}
        </div>
      )}

      {/* Create Goal Form */}
      {showForm && (
        <div className="mb-8 rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-xl font-bold text-green-900">
            Create a New Goal
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Goal Title
              </label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Example: Learn React"
                required
                className="w-full rounded-xl border border-green-100 px-4 py-3 outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100"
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
                placeholder="Describe what you want to achieve..."
                rows="3"
                className="w-full rounded-xl border border-green-100 px-4 py-3 outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Category
                </label>

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-green-100 bg-white px-4 py-3 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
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
                  Target Date
                </label>

                <input
                  type="date"
                  name="targetDate"
                  value={formData.targetDate}
                  onChange={handleChange}
                  min={new Date().toISOString().split("T")[0]}
                  required
                  className="w-full rounded-xl border border-green-100 px-4 py-3 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
                />
              </div>
            </div>

            <button
              type="submit"
              className="rounded-xl bg-green-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
            >
              Save Goal
            </button>
          </form>
        </div>
      )}

      {/* Goals List */}
      <div className="mb-5">
        <h2 className="text-xl font-bold text-green-900">My Learning Goals</h2>

        <p className="mt-1 text-sm text-slate-500">
          {goals.length} {goals.length === 1 ? "goal" : "goals"} created
        </p>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white p-10 text-center text-slate-500">
          Loading goals...
        </div>
      ) : goals.length === 0 ? (
        <div className="rounded-2xl border border-green-100 bg-white p-10 text-center">
          <div className="mb-4 text-4xl">🎯</div>

          <h3 className="text-lg font-bold text-green-900">
            No Learning Goals Yet
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Start by creating your first learning goal.
          </p>

          <button
            onClick={() => setShowForm(true)}
            className="mt-5 rounded-xl bg-green-800 px-5 py-3 text-sm font-semibold text-white hover:bg-green-900"
          >
            Create Your First Goal
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {goals.map((goal) => (
            <div
              key={goal._id}
              className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-800">
                  {goal.category}
                </span>

                <span className="text-xs font-medium text-slate-400">
                  {new Date(goal.targetDate).toLocaleDateString()}
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-800">{goal.title}</h3>

              <p className="mt-2 min-h-10 text-sm leading-6 text-slate-500">
                {goal.description || "No description provided."}
              </p>

              {/* Progress */}
              <div className="mt-6">
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-medium text-slate-500">Progress</span>

                  <span className="font-bold text-green-800">
                    {goal.progress}%
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-green-100">
                  <div
                    className="h-full rounded-full bg-green-700 transition-all"
                    style={{
                      width: `${goal.progress}%`,
                    }}
                  />
                </div>
              </div>

              {/* Status */}
              <div className="mt-5 border-t border-slate-100 pt-4">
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Goals;
