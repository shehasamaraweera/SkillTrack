
import { useEffect, useMemo, useRef, useState } from "react";
import API from "../services/api";

const initialForm = {
  title: "",
  description: "",
  url: "",
  category: "Other",
  type: "Other",
  status: "To Learn",
  notes: "",
};

const resourceTypes = [
  { name: "Article", icon: "📄", description: "Reading materials" },
  { name: "Video", icon: "▶️", description: "Video tutorials" },
  { name: "Course", icon: "🎓", description: "Structured courses" },
  { name: "Documentation", icon: "📚", description: "Technical guides" },
  { name: "Other", icon: "🔗", description: "Other resources" },
];

const Resources = () => {
  const [resources, setResources] = useState([]);
  const [formData, setFormData] = useState(initialForm);

  const [editingResource, setEditingResource] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Form scrolling
  const formRef = useRef(null);
  const [shouldScrollToForm, setShouldScrollToForm] = useState(false);

  const fetchResources = async () => {
    try {
      setError("");
      const response = await API.get("/api/resources");
      setResources(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load resources.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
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
    setEditingResource(null);
    setShowForm(false);
  };

  const handleAddResource = () => {
    resetForm();
    setMessage("");
    setError("");
    setShouldScrollToForm(true);
    setShowForm(true);
  };

  const handleEditResource = (resource) => {
    setEditingResource(resource);

    setFormData({
      title: resource.title,
      description: resource.description || "",
      url: resource.url,
      category: resource.category || "Other",
      type: resource.type || "Other",
      status: resource.status,
      notes: resource.notes || "",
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

      if (editingResource) {
        await API.put(`/api/resources/${editingResource._id}`, formData);
        setMessage("Resource updated successfully!");
      } else {
        await API.post("/api/resources", formData);
        setMessage("Resource added successfully!");
      }

      resetForm();
      await fetchResources();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteResource = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this resource?",
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await API.delete(`/api/resources/${id}`);

      setResources((prev) => prev.filter((resource) => resource._id !== id));

      setMessage("Resource deleted successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete resource.");
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      setError("");

      const response = await API.put(`/api/resources/${id}`, { status });

      setResources((prev) =>
        prev.map((resource) =>
          resource._id === id ? response.data.resource : resource,
        ),
      );

      setMessage("Learning status updated!");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update status.");
    }
  };

  const filteredResources = useMemo(() => {
    return resources.filter((resource) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        (resource.title || "").toLowerCase().includes(searchValue) ||
        (resource.description || "").toLowerCase().includes(searchValue) ||
        (resource.category || "").toLowerCase().includes(searchValue) ||
        (resource.notes || "").toLowerCase().includes(searchValue);

      const matchesCategory =
        categoryFilter === "All" || resource.category === categoryFilter;

      const matchesType = typeFilter === "All" || resource.type === typeFilter;

      const matchesStatus =
        statusFilter === "All" || resource.status === statusFilter;

      return matchesSearch && matchesCategory && matchesType && matchesStatus;
    });
  }, [resources, search, categoryFilter, typeFilter, statusFilter]);

  const totalResources = resources.length;

  const toLearnCount = resources.filter(
    (resource) => resource.status === "To Learn",
  ).length;

  const learningCount = resources.filter(
    (resource) => resource.status === "Learning",
  ).length;

  const completedCount = resources.filter(
    (resource) => resource.status === "Completed",
  ).length;

  const completionRate = totalResources
    ? Math.round((completedCount / totalResources) * 100)
    : 0;

  const getStatusStyle = (status) => {
    if (status === "Completed") {
      return "bg-green-50 text-green-800 border-green-100";
    }

    if (status === "Learning") {
      return "bg-blue-50 text-blue-700 border-blue-100";
    }

    return "bg-amber-50 text-amber-700 border-amber-100";
  };

  const getTypeIcon = (type) => {
    const found = resourceTypes.find((item) => item.name === type);
    return found?.icon || "🔗";
  };

  const getTypeColor = (type) => {
    const colors = {
      Article: "bg-blue-50 text-blue-700",
      Video: "bg-red-50 text-red-700",
      Course: "bg-purple-50 text-purple-700",
      Documentation: "bg-amber-50 text-amber-700",
      Other: "bg-green-50 text-green-800",
    };

    return colors[type] || colors.Other;
  };

  const categories = [
    "Programming",
    "Web Development",
    "AI & ML",
    "Database",
    "Computer Science",
    "University",
    "Personal Development",
    "Other",
  ];

  const statCards = [
    {
      title: "Total Resources",
      value: totalResources,
      subtitle: "All saved materials",
      icon: "▤",
      color: "text-[#1B5E3B]",
      bg: "bg-green-50",
    },
    {
      title: "To Learn",
      value: toLearnCount,
      subtitle: "Waiting to explore",
      icon: "◷",
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Learning",
      value: learningCount,
      subtitle: "Currently studying",
      icon: "↗",
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Completed",
      value: completedCount,
      subtitle: "Finished materials",
      icon: "✓",
      color: "text-green-700",
      bg: "bg-green-50",
    },
  ];

  return (
    <div className="space-y-7 pb-10">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#123B2A] via-[#1B5E3B] to-[#28764D] p-7 md:p-9 text-white shadow-lg">
        <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full border-[35px] border-white/5" />
        <div className="absolute -right-4 -bottom-32 h-72 w-72 rounded-full bg-white/5" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div className="lg:col-span-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-green-100">
              <span className="h-2 w-2 rounded-full bg-green-300" />
              YOUR PERSONAL KNOWLEDGE SPACE
            </div>

            <h1 className="mt-5 text-3xl md:text-4xl font-bold tracking-tight">
              Resource Library
            </h1>

            <p className="mt-3 max-w-xl text-sm md:text-base leading-7 text-green-100/90">
              Keep your favourite tutorials, articles, courses, and
              documentation in one organised learning space.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                onClick={handleAddResource}
                className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#123B2A] shadow-md transition hover:-translate-y-1 hover:bg-green-50"
              >
                + Add New Resource
              </button>

              <div className="rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-medium text-white">
                {totalResources} Saved Resources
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
                  Completed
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
          <button onClick={() => setMessage("")} className="ml-auto">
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
        <div className="mb-4">
          <h2 className="text-xl font-bold text-[#123B2A]">Library Overview</h2>
          <p className="mt-1 text-sm text-gray-500">
            Track your saved learning materials.
          </p>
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

      {/* LEARNING PROGRESS AND TYPES */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#123B2A]">
                Learning Progress
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Your resource completion overview.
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

          <div className="mt-6 grid grid-cols-3 gap-3">
            <div>
              <p className="text-2xl font-bold text-amber-600">
                {toLearnCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">To Learn</p>
            </div>

            <div>
              <p className="text-2xl font-bold text-blue-600">
                {learningCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">Learning</p>
            </div>

            <div>
              <p className="text-2xl font-bold text-green-700">
                {completedCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">Completed</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#123B2A]">Resource Types</h2>
          <p className="mt-1 text-sm text-gray-500">
            Your saved material formats.
          </p>

          <div className="mt-5 space-y-4">
            {resourceTypes.map((type) => {
              const count = resources.filter(
                (resource) => resource.type === type.name,
              ).length;

              return (
                <div
                  key={type.name}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-50 text-xl">
                      {type.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-700">
                        {type.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        {type.description}
                      </p>
                    </div>
                  </div>

                  <span className="rounded-lg bg-green-50 px-3 py-1 text-sm font-bold text-[#1B5E3B]">
                    {count}
                  </span>
                </div>
              );
            })}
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
                Knowledge Workspace
              </p>
              <h2 className="mt-1 text-xl font-bold">
                {editingResource ? "Edit Resource" : "Add New Resource"}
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
                  Resource Title <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. React Official Documentation"
                  required
                  maxLength={150}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition focus:border-[#1B5E3B] focus:bg-white focus:ring-4 focus:ring-green-50"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Resource URL <span className="text-red-500">*</span>
                </label>

                <input
                  type="url"
                  name="url"
                  value={formData.url}
                  onChange={handleChange}
                  placeholder="https://example.com"
                  required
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
                  placeholder="What can you learn from this resource?"
                  rows="3"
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
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Resource Type
                </label>

                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-[#1B5E3B] focus:ring-4 focus:ring-green-50"
                >
                  {resourceTypes.map((type) => (
                    <option key={type.name} value={type.name}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Learning Status
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {["To Learn", "Learning", "Completed"].map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setFormData({ ...formData, status })}
                      className={`rounded-xl border p-3 text-sm font-semibold transition ${
                        formData.status === status
                          ? "border-[#1B5E3B] bg-green-50 text-[#1B5E3B] ring-2 ring-green-100"
                          : "border-gray-200 bg-white text-gray-500 hover:border-green-200"
                      }`}
                    >
                      {status === "Completed"
                        ? "✓ "
                        : status === "Learning"
                          ? "↗ "
                          : "◷ "}
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Personal Notes
                </label>

                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Write your own notes, important points, or things to remember..."
                  rows="4"
                  className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition focus:border-[#1B5E3B] focus:bg-white focus:ring-4 focus:ring-green-50"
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
                  : editingResource
                    ? "Save Changes"
                    : "Add Resource"}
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

      {/* SEARCH AND FILTERS */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#123B2A]">
              Explore Your Library
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Find your saved materials quickly.
            </p>
          </div>

          <button
            onClick={() => {
              setSearch("");
              setCategoryFilter("All");
              setTypeFilter("All");
              setStatusFilter("All");
            }}
            className="text-left text-sm font-semibold text-[#1B5E3B] hover:underline"
          >
            Clear Filters
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              ⌕
            </span>

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search resources..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 outline-none transition focus:border-[#1B5E3B] focus:bg-white"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-[#1B5E3B]"
          >
            <option value="All">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-[#1B5E3B]"
          >
            <option value="All">All Types</option>
            {resourceTypes.map((type) => (
              <option key={type.name} value={type.name}>
                {type.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-[#1B5E3B]"
          >
            <option value="All">All Statuses</option>
            <option value="To Learn">To Learn</option>
            <option value="Learning">Learning</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </section>

      {/* RESOURCE LIST */}
      <section>
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#123B2A]">
              Saved Resources
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Your personal collection of learning materials.
            </p>
          </div>

          <span className="w-fit rounded-full bg-green-50 px-4 py-2 text-xs font-bold text-green-800">
            {filteredResources.length} RESULTS
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-2xl border border-gray-100 bg-white p-6"
              >
                <div className="flex justify-between">
                  <div className="h-5 w-24 rounded bg-gray-200" />
                  <div className="h-12 w-12 rounded-xl bg-gray-200" />
                </div>
                <div className="mt-5 h-6 w-2/3 rounded bg-gray-200" />
                <div className="mt-4 h-4 w-full rounded bg-gray-100" />
                <div className="mt-2 h-4 w-3/4 rounded bg-gray-100" />
                <div className="mt-7 h-10 rounded bg-gray-100" />
              </div>
            ))}
          </div>
        ) : filteredResources.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-green-200 bg-white px-6 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-green-50 text-4xl">
              📚
            </div>

            <h3 className="mt-5 text-xl font-bold text-[#123B2A]">
              {resources.length === 0
                ? "Your library is waiting for its first resource"
                : "No matching resources"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              {resources.length === 0
                ? "Save useful tutorials, articles, courses, and documentation to build your personal learning collection."
                : "Try changing your search or filters to find your saved materials."}
            </p>

            {resources.length === 0 && (
              <button
                onClick={handleAddResource}
                className="mt-6 rounded-xl bg-[#1B5E3B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#123B2A]"
              >
                + Add Your First Resource
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredResources.map((resource) => (
              <article
                key={resource._id}
                className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-green-100 hover:shadow-xl"
              >
                <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-[#1B5E3B] to-[#8AB99A]" />

                <div className="pl-2">
                  {/* CARD HEADER */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="rounded-lg bg-green-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1B5E3B]">
                        {resource.category || "Other"}
                      </span>

                      <h3 className="mt-3 break-words text-lg font-bold text-[#123B2A] transition group-hover:text-[#1B5E3B]">
                        {resource.title}
                      </h3>
                    </div>

                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gray-50 text-3xl transition group-hover:scale-110">
                      {getTypeIcon(resource.type)}
                    </div>
                  </div>

                  {/* DESCRIPTION */}
                  <p className="mt-3 min-h-10 whitespace-pre-wrap break-words text-sm leading-6 text-gray-500">
                    {resource.description || "No description provided."}
                  </p>

                  {/* TAGS */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getTypeColor(resource.type)}`}
                    >
                      {resource.type}
                    </span>

                    <span
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${getStatusStyle(resource.status)}`}
                    >
                      {resource.status}
                    </span>
                  </div>

                  {/* PERSONAL NOTES */}
                  {resource.notes && (
                    <div className="mt-5 rounded-xl border border-green-100 bg-[#F4F7F4] p-4">
                      <div className="flex items-center gap-2">
                        <span className="text-[#1B5E3B]">✎</span>
                        <p className="text-xs font-bold uppercase tracking-wide text-[#123B2A]">
                          Personal Notes
                        </p>
                      </div>

                      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-gray-600">
                        {resource.notes}
                      </p>
                    </div>
                  )}

                  {/* LEARNING STATUS */}
                  <div className="mt-5">
                    <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-400">
                      Learning Progress
                    </label>

                    <select
                      value={resource.status}
                      onChange={(e) =>
                        handleStatusChange(resource._id, e.target.value)
                      }
                      className={`w-full rounded-xl border px-4 py-3 text-sm font-semibold outline-none transition focus:ring-2 focus:ring-green-100 ${getStatusStyle(resource.status)}`}
                    >
                      <option value="To Learn">To Learn</option>
                      <option value="Learning">Learning</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                  {/* RESOURCE LINK */}
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 flex items-center justify-between gap-3 rounded-xl bg-[#F4F7F4] p-4 text-sm font-semibold text-[#1B5E3B] transition hover:bg-green-50"
                  >
                    <span className="min-w-0 truncate">
                      Open Learning Resource
                    </span>
                    <span className="shrink-0 text-lg">↗</span>
                  </a>

                  {/* ACTIONS */}
                  <div className="mt-5 flex gap-3 border-t border-gray-100 pt-4">
                    <button
                      onClick={() => handleEditResource(resource)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-50 py-3 text-sm font-semibold text-[#1B5E3B] transition hover:bg-green-100"
                    >
                      ✎ Edit
                    </button>

                    <button
                      onClick={() => handleDeleteResource(resource._id)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-50 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                    >
                      ⌫ Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* FOOTER INSIGHT */}
      {!loading && resources.length > 0 && (
        <section className="rounded-2xl border border-green-100 bg-gradient-to-r from-green-50 to-white p-5 md:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#1B5E3B]">
                Keep Building Your Knowledge
              </p>

              <h3 className="mt-2 text-lg font-bold text-[#123B2A]">
                {completionRate === 100
                  ? "Excellent! You have completed every saved resource."
                  : toLearnCount > 0
                    ? "You have new learning materials waiting for you."
                    : "Keep going. Your learning progress is growing."}
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                {completedCount} of {totalResources} resources completed.
              </p>
            </div>

            <button
              onClick={() => {
                setStatusFilter("To Learn");
                setCategoryFilter("All");
                setTypeFilter("All");
                setSearch("");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="shrink-0 rounded-xl border border-green-200 bg-white px-5 py-3 text-sm font-semibold text-[#1B5E3B] transition hover:bg-green-50"
            >
              Explore To Learn →
            </button>
          </div>
        </section>
      )}
    </div>
  );
};

export default Resources;
