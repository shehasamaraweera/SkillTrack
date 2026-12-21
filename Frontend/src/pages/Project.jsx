import { useEffect, useMemo, useRef, useState } from "react";
import API from "../services/api";

const emptyForm = {
  title: "",
  description: "",
  category: "Web Development",
  startDate: "",
  deadline: "",
  status: "Planning",
  progress: 0,
  technologies: "",
  githubUrl: "",
  liveUrl: "",
  milestones: [],
};

const categories = [
  "University",
  "Personal",
  "Web Development",
  "AI & ML",
  "Other",
];

const statuses = ["Planning", "In Progress", "On Hold", "Completed"];

const formatDate = (date) => {
  if (!date) return "Not set";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getDeadlineStatus = (deadline, status) => {
  if (status === "Completed") return "Completed";
  if (!deadline) return "No Deadline";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const due = new Date(deadline);
  due.setHours(0, 0, 0, 0);

  const days = Math.ceil((due - today) / 86400000);

  if (days < 0) return "Overdue";
  if (days <= 7) return "Due Soon";

  return "On Track";
};

const deadlineStyles = {
  Completed: "bg-green-100 text-green-800",
  Overdue: "bg-red-50 text-red-700",
  "Due Soon": "bg-amber-50 text-amber-700",
  "On Track": "bg-emerald-50 text-emerald-700",
  "No Deadline": "bg-slate-100 text-slate-600",
};

const statusStyles = {
  Planning: "bg-slate-100 text-slate-700",
  "In Progress": "bg-emerald-50 text-emerald-700",
  "On Hold": "bg-amber-50 text-amber-700",
  Completed: "bg-green-100 text-green-800",
};

const getProgressColor = (progress) => {
  if (progress === 100) return "bg-green-600";
  if (progress >= 60) return "bg-emerald-600";
  if (progress >= 30) return "bg-lime-600";
  return "bg-amber-500";
};

const StatCard = ({ icon, label, value, description, color }) => (
  <div className="group rounded-2xl border border-green-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <h3 className="mt-3 text-3xl font-bold tracking-tight text-green-950">
          {value}
        </h3>
        <p className="mt-2 text-xs text-slate-400">{description}</p>
      </div>

      <div
        className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl transition group-hover:scale-110 ${color}`}
      >
        {icon}
      </div>
    </div>
  </div>
);

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [progressDrafts, setProgressDrafts] = useState({});
  const [savingProgress, setSavingProgress] = useState(null);
  const [savingMilestone, setSavingMilestone] = useState(null);

  // Form scrolling
  const formRef = useRef(null);
  const [shouldScrollToForm, setShouldScrollToForm] = useState(false);

  // Fetch projects
  const fetchProjects = async () => {
    try {
      const response = await API.get("/api/projects");
      setProjects(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load projects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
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

  // Project statistics
  const stats = useMemo(() => {
    const total = projects.length;

    const active = projects.filter(
      (project) => project.status === "In Progress",
    ).length;

    const completed = projects.filter(
      (project) => project.status === "Completed",
    ).length;

    const overdue = projects.filter(
      (project) =>
        getDeadlineStatus(project.deadline, project.status) === "Overdue",
    ).length;

    const averageProgress = total
      ? Math.round(
          projects.reduce(
            (sum, project) => sum + (Number(project.progress) || 0),
            0,
          ) / total,
        )
      : 0;

    return {
      total,
      active,
      completed,
      overdue,
      averageProgress,
    };
  }, [projects]);

  // Search and filter
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        (project.title || "").toLowerCase().includes(keyword) ||
        (project.description || "").toLowerCase().includes(keyword) ||
        (project.category || "").toLowerCase().includes(keyword) ||
        (project.technologies || []).some((tech) =>
          tech.toLowerCase().includes(keyword),
        );

      const matchesStatus =
        statusFilter === "All" || project.status === statusFilter;

      const matchesCategory =
        categoryFilter === "All" || project.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [projects, search, statusFilter, categoryFilter]);

  // Form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      if (name === "progress") {
        const progress = Number(value);

        return {
          ...prev,
          progress,
          status:
            progress === 100
              ? "Completed"
              : prev.status === "Completed"
                ? "In Progress"
                : prev.status,
        };
      }

      return {
        ...prev,
        [name]: value,
      };
    });
  };

  const handleStatusChange = (e) => {
    const status = e.target.value;

    setFormData((prev) => ({
      ...prev,
      status,
      progress:
        status === "Completed"
          ? 100
          : prev.status === "Completed"
            ? 0
            : prev.progress,
    }));
  };

  // Milestone functions
  const addMilestone = () => {
    setFormData((prev) => ({
      ...prev,
      milestones: [
        ...prev.milestones,
        {
          title: "",
          completed: false,
          dueDate: "",
        },
      ],
    }));
  };

  const updateMilestone = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      milestones: prev.milestones.map((milestone, i) =>
        i === index ? { ...milestone, [field]: value } : milestone,
      ),
    }));
  };

  const removeMilestone = (index) => {
    setFormData((prev) => ({
      ...prev,
      milestones: prev.milestones.filter((_, i) => i !== index),
    }));
  };

  // Reset form
  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  // Open create form and scroll to it
  const openCreateForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setMessage("");
    setError("");
    setShouldScrollToForm(true);
    setShowForm(true);
  };

  // Create or update project
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!formData.title.trim() || !formData.deadline) {
      setError("Please enter a project title and deadline.");
      return;
    }

    if (formData.milestones.some((milestone) => !milestone.title.trim())) {
      setError("Please enter a title for every milestone.");
      return;
    }

    if (
      formData.startDate &&
      new Date(formData.startDate) > new Date(formData.deadline)
    ) {
      setError("The start date cannot be after the project deadline.");
      return;
    }

    const technologies = formData.technologies
      .split(",")
      .map((tech) => tech.trim())
      .filter(Boolean);

    const data = {
      ...formData,
      title: formData.title.trim(),
      technologies,
      progress: formData.status === "Completed" ? 100 : formData.progress,
      milestones: formData.milestones.map((milestone) => ({
        ...milestone,
        title: milestone.title.trim(),
        dueDate: milestone.dueDate || undefined,
      })),
    };

    try {
      setSaving(true);

      if (editingId) {
        const response = await API.put(`/api/projects/${editingId}`, data);

        if (response.data.project) {
          setProjects((prev) =>
            prev.map((project) =>
              project._id === editingId ? response.data.project : project,
            ),
          );
        } else {
          await fetchProjects();
        }

        setMessage("Project updated successfully!");
      } else {
        await API.post("/api/projects", data);
        await fetchProjects();

        setMessage("Project created successfully!");
      }

      setProgressDrafts({});
      resetForm();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Edit project and scroll to the form
  const handleEdit = (project) => {
    setEditingId(project._id);

    setFormData({
      title: project.title || "",
      description: project.description || "",
      category: project.category || "Other",
      startDate: project.startDate
        ? new Date(project.startDate).toISOString().slice(0, 10)
        : "",
      deadline: project.deadline
        ? new Date(project.deadline).toISOString().slice(0, 10)
        : "",
      status: project.status || "Planning",
      progress: Number(project.progress) || 0,
      technologies: (project.technologies || []).join(", "),
      githubUrl: project.githubUrl || "",
      liveUrl: project.liveUrl || "",
      milestones: (project.milestones || []).map((milestone) => ({
        _id: milestone._id,
        title: milestone.title,
        completed: milestone.completed,
        dueDate: milestone.dueDate
          ? new Date(milestone.dueDate).toISOString().slice(0, 10)
          : "",
      })),
    });

    setShowForm(true);
    setError("");
    setMessage("");
    setShouldScrollToForm(true);
  };

  // Delete project
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?",
    );

    if (!confirmed) return;

    try {
      await API.delete(`/api/projects/${id}`);

      setProjects((prev) => prev.filter((project) => project._id !== id));

      if (editingId === id) {
        resetForm();
      }

      setProgressDrafts((prev) => {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      });

      setMessage("Project deleted successfully!");
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete project.");
    }
  };

  // Progress preview
  const handleProgressDraft = (projectId, value) => {
    setProgressDrafts((prev) => ({
      ...prev,
      [projectId]: Number(value),
    }));
  };

  // Save project progress
  const handleProgressSave = async (project) => {
    const progress =
      progressDrafts[project._id] ?? Number(project.progress) ?? 0;

    const newStatus =
      progress === 100
        ? "Completed"
        : project.status === "Completed"
          ? "In Progress"
          : project.status;

    try {
      setSavingProgress(project._id);
      setError("");
      setMessage("");

      const response = await API.put(`/api/projects/${project._id}`, {
        progress,
        status: newStatus,
      });

      const updatedProject = response.data.project;

      if (updatedProject) {
        setProjects((prev) =>
          prev.map((item) =>
            item._id === project._id ? updatedProject : item,
          ),
        );
      } else {
        await fetchProjects();
      }

      setProgressDrafts((prev) => {
        const updated = { ...prev };
        delete updated[project._id];
        return updated;
      });

      setMessage("Project progress updated successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update progress.");
    } finally {
      setSavingProgress(null);
    }
  };

  // Toggle milestone
  const handleMilestoneToggle = async (project, milestoneId) => {
    const updatedMilestones = project.milestones.map((milestone) =>
      milestone._id === milestoneId
        ? {
            ...milestone,
            completed: !milestone.completed,
          }
        : milestone,
    );

    try {
      setSavingMilestone(milestoneId);
      setError("");

      const response = await API.put(`/api/projects/${project._id}`, {
        milestones: updatedMilestones,
      });

      if (response.data.project) {
        setProjects((prev) =>
          prev.map((item) =>
            item._id === project._id ? response.data.project : item,
          ),
        );
      } else {
        await fetchProjects();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update milestone.");
    } finally {
      setSavingMilestone(null);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setCategoryFilter("All");
  };

  return (
    <div className="w-full space-y-8 pb-10">
      {/* HERO HEADER */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#123B2A] via-[#18583A] to-[#24734B] p-7 text-white shadow-xl md:p-9">
        <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/5 blur-2xl" />
        <div className="absolute -bottom-24 right-1/3 h-52 w-52 rounded-full bg-emerald-300/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-50">
              <span className="h-2 w-2 rounded-full bg-green-300" />
              YOUR PROJECT WORKSPACE
            </div>

            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              Project Tracker
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-7 text-green-50/80 md:text-base">
              Bring your ideas to life. Organise your work, manage milestones,
              and keep every project moving towards completion.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-green-50/80">
              <span className="flex items-center gap-2">
                <span className="text-lg">📁</span>
                {stats.total} Total Projects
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
                resetForm();
              } else {
                openCreateForm();
              }
            }}
            className="flex shrink-0 items-center justify-center gap-3 rounded-2xl bg-white px-6 py-4 text-sm font-bold text-green-900 shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-green-50 hover:shadow-xl"
          >
            <span className="text-xl">{showForm ? "×" : "+"}</span>
            {showForm ? "Close Form" : "Create New Project"}
          </button>
        </div>

        <div className="absolute bottom-5 right-8 hidden h-24 w-24 items-center justify-center rounded-full border border-white/10 bg-white/5 text-4xl opacity-40 md:flex">
          🚀
        </div>
      </section>

      {/* MESSAGES */}
      {message && (
        <div
          role="status"
          className="flex items-center justify-between gap-4 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800"
        >
          <span className="flex items-center gap-3">
            <span className="text-lg">✓</span>
            {message}
          </span>

          <button
            onClick={() => setMessage("")}
            className="rounded-lg px-2 py-1 text-lg opacity-60 hover:bg-green-100 hover:opacity-100"
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
        >
          <span className="flex items-center gap-3">
            <span className="text-lg">!</span>
            {error}
          </span>

          <button
            onClick={() => setError("")}
            className="rounded-lg px-2 py-1 text-lg opacity-60 hover:bg-red-100 hover:opacity-100"
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      {/* STATISTICS */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-green-950">Project Overview</h2>
          <p className="mt-1 text-sm text-slate-500">
            A quick look at your project activity.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon="📁"
            label="Total Projects"
            value={stats.total}
            description="All your projects"
            color="bg-green-50 text-green-800"
          />

          <StatCard
            icon="🚀"
            label="In Progress"
            value={stats.active}
            description="Projects currently active"
            color="bg-emerald-50 text-emerald-700"
          />

          <StatCard
            icon="🏆"
            label="Completed"
            value={stats.completed}
            description="Successfully finished"
            color="bg-lime-50 text-lime-700"
          />

          <StatCard
            icon="⏰"
            label="Overdue"
            value={stats.overdue}
            description="Past their deadlines"
            color="bg-amber-50 text-amber-700"
          />
        </div>
      </section>

      {/* OVERALL PROGRESS */}
      <section className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm md:p-7">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold text-green-700">
              PROJECT PERFORMANCE
            </p>

            <h2 className="mt-2 text-xl font-bold text-green-950">
              Your overall progress
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Average completion across all your projects.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div
              className="flex h-16 w-16 items-center justify-center rounded-full p-1.5"
              style={{
                background: `conic-gradient(#1b6b43 ${stats.averageProgress * 3.6}deg, #e6f0e8 0deg)`,
              }}
            >
              <div className="flex h-full w-full items-center justify-center rounded-full bg-white text-sm font-bold text-green-800">
                {stats.averageProgress}%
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
          <span>Project started</span>
          <span>Project completed</span>
        </div>
      </section>

      {/* CREATE / EDIT FORM */}
      {showForm && (
        <section
          ref={formRef}
          id="project-form"
          className="scroll-mt-6 overflow-hidden rounded-2xl border border-green-100 bg-white shadow-lg"
        >
          <div className="flex items-center justify-between border-b border-green-50 bg-green-50/60 px-6 py-5 md:px-8">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl">✏️</span>
                <h2 className="text-xl font-bold text-green-950">
                  {editingId ? "Edit Project" : "Create New Project"}
                </h2>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Add project details and organise your work.
              </p>
            </div>

            <button
              onClick={resetForm}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-xl text-slate-400 transition hover:bg-red-50 hover:text-red-600"
              aria-label="Close form"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7 p-6 md:p-8">
            {/* BASIC DETAILS */}
            <div>
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-800">
                  01
                </span>

                <div>
                  <h3 className="font-bold text-green-950">
                    Basic Information
                  </h3>
                  <p className="text-xs text-slate-500">
                    Tell us about your project.
                  </p>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Project Title *
                  </label>

                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Example: SkillTrack Application"
                    maxLength={100}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Project Category
                  </label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Project Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="4"
                  maxLength={1000}
                  placeholder="Describe your project, its purpose, and what you want to achieve..."
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-slate-400 focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
                />

                <p className="mt-1 text-right text-xs text-slate-400">
                  {formData.description.length}/1000 characters
                </p>
              </div>
            </div>

            {/* PROJECT TIMELINE */}
            <div className="border-t border-slate-100 pt-6">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-800">
                  02
                </span>

                <div>
                  <h3 className="font-bold text-green-950">Project Timeline</h3>
                  <p className="text-xs text-slate-500">
                    Set your project dates and status.
                  </p>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Start Date
                  </label>

                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Project Deadline *
                  </label>

                  <input
                    type="date"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Project Status
                  </label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleStatusChange}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-sm font-semibold text-slate-700">
                      Project Progress
                    </label>

                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-800">
                      {formData.progress}%
                    </span>
                  </div>

                  <input
                    type="range"
                    name="progress"
                    min="0"
                    max="100"
                    step="5"
                    value={formData.progress}
                    onChange={handleChange}
                    className="mt-3 w-full cursor-pointer accent-green-700"
                  />

                  <div className="mt-1 flex justify-between text-xs text-slate-400">
                    <span>0%</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* TECHNOLOGIES AND LINKS */}
            <div className="border-t border-slate-100 pt-6">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-800">
                  03
                </span>

                <div>
                  <h3 className="font-bold text-green-950">
                    Technologies & Links
                  </h3>
                  <p className="text-xs text-slate-500">
                    Add the tools and project links.
                  </p>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Technologies Used
                </label>

                <input
                  type="text"
                  name="technologies"
                  value={formData.technologies}
                  onChange={handleChange}
                  placeholder="React, Node.js, MongoDB, Tailwind CSS"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
                />

                <p className="mt-2 text-xs text-slate-400">
                  Separate technologies with commas.
                </p>
              </div>

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    GitHub Repository
                  </label>

                  <input
                    type="url"
                    name="githubUrl"
                    value={formData.githubUrl}
                    onChange={handleChange}
                    placeholder="https://github.com/username/project"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Live Project URL
                  </label>

                  <input
                    type="url"
                    name="liveUrl"
                    value={formData.liveUrl}
                    onChange={handleChange}
                    placeholder="https://your-project.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
                  />
                </div>
              </div>
            </div>

            {/* MILESTONES */}
            <div className="border-t border-slate-100 pt-6">
              <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-800">
                    04
                  </span>

                  <div>
                    <h3 className="font-bold text-green-950">
                      Project Milestones
                    </h3>
                    <p className="text-xs text-slate-500">
                      Break your project into smaller tasks.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={addMilestone}
                  className="rounded-xl bg-green-50 px-4 py-2.5 text-sm font-bold text-green-800 transition hover:bg-green-100"
                >
                  + Add Milestone
                </button>
              </div>

              {formData.milestones.length === 0 ? (
                <div className="rounded-xl border border-dashed border-green-200 bg-green-50/40 px-5 py-8 text-center">
                  <div className="text-3xl">📌</div>
                  <p className="mt-3 text-sm font-semibold text-green-950">
                    No milestones added
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Add milestones to organise your project into smaller steps.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {formData.milestones.map((milestone, index) => (
                    <div
                      key={milestone._id || index}
                      className="grid gap-3 rounded-xl border border-green-100 bg-[#F7FAF7] p-4 md:grid-cols-[1fr_190px_auto]"
                    >
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">
                          Milestone {index + 1}
                        </label>

                        <input
                          type="text"
                          value={milestone.title}
                          onChange={(e) =>
                            updateMilestone(index, "title", e.target.value)
                          }
                          placeholder="Enter milestone title"
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-600"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500">
                          Target Date
                        </label>

                        <input
                          type="date"
                          value={milestone.dueDate}
                          onChange={(e) =>
                            updateMilestone(index, "dueDate", e.target.value)
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-600"
                        />
                      </div>

                      <div className="flex items-end">
                        <button
                          type="button"
                          onClick={() => removeMilestone(index)}
                          className="w-full rounded-lg px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 md:w-auto"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* FORM ACTIONS */}
            <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-6">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-green-800 px-7 py-3 text-sm font-bold text-white shadow-md transition hover:bg-green-900 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save Project Changes"
                    : "Create Project"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-200 px-7 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* PROJECT LIST */}
      <section>
        <div className="mb-5 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <h2 className="text-xl font-bold text-green-950">My Projects</h2>

            <p className="mt-1 text-sm text-slate-500">
              Explore, organise, and manage your projects.
            </p>
          </div>

          <span className="w-fit rounded-full bg-green-50 px-4 py-2 text-xs font-semibold text-green-800">
            {filteredProjects.length} of {projects.length} projects
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="mb-6 rounded-2xl border border-green-100 bg-white p-4 shadow-sm">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                ⌕
              </span>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 outline-none transition focus:border-green-600 focus:ring-4 focus:ring-green-100"
            >
              <option value="All">All Statuses</option>

              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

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
          </div>

          {(search || statusFilter !== "All" || categoryFilter !== "All") && (
            <button
              onClick={clearFilters}
              className="mt-3 text-xs font-semibold text-green-700 transition hover:text-green-950"
            >
              ✕ Clear all filters
            </button>
          )}
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="grid gap-5 xl:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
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
        ) : projects.length === 0 ? (
          /* EMPTY STATE */
          <div className="rounded-3xl border border-dashed border-green-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-green-50 text-4xl">
              🚀
            </div>

            <h3 className="mt-6 text-xl font-bold text-green-950">
              Your project journey starts here
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              You haven't created any projects yet. Add your first project and
              start turning your ideas into something real.
            </p>

            <button
              onClick={openCreateForm}
              className="mt-6 rounded-xl bg-green-800 px-7 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-1 hover:bg-green-900"
            >
              + Create Your First Project
            </button>
          </div>
        ) : filteredProjects.length === 0 ? (
          /* NO RESULTS */
          <div className="rounded-2xl border border-green-100 bg-white px-6 py-14 text-center">
            <div className="text-4xl">🔎</div>

            <h3 className="mt-4 text-lg font-bold text-green-950">
              No matching projects found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try changing your search term or filters.
            </p>

            <button
              onClick={clearFilters}
              className="mt-5 text-sm font-semibold text-green-700 hover:text-green-950"
            >
              Clear filters
            </button>
          </div>
        ) : (
          /* PROJECT CARDS */
          <div className="grid gap-5 xl:grid-cols-2">
            {filteredProjects.map((project) => {
              const progress = Math.min(
                100,
                Math.max(0, Number(project.progress) || 0),
              );

              const currentProgress = progressDrafts[project._id] ?? progress;

              const hasProgressChanges = currentProgress !== progress;

              const completedMilestones =
                project.milestones?.filter((milestone) => milestone.completed)
                  .length || 0;

              const totalMilestones = project.milestones?.length || 0;

              const deadlineStatus = getDeadlineStatus(
                project.deadline,
                project.status,
              );

              return (
                <article
                  key={project._id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-xl"
                >
                  {/* CARD TOP */}
                  <div className="border-b border-green-50 bg-gradient-to-r from-green-50/80 to-white p-5 md:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="inline-block max-w-full truncate rounded-full bg-green-100 px-3 py-1.5 text-xs font-bold text-green-800">
                          {project.category}
                        </span>

                        <h3 className="mt-3 break-words text-xl font-bold text-green-950 transition group-hover:text-green-700">
                          {project.title}
                        </h3>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${statusStyles[project.status] || statusStyles.Planning}`}
                      >
                        {project.status}
                      </span>
                    </div>

                    <p className="mt-3 min-h-10 text-sm leading-6 text-slate-500">
                      {project.description || "No description provided."}
                    </p>
                  </div>

                  <div className="flex flex-1 flex-col p-5 md:p-6">
                    {/* DATES */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="rounded-xl bg-[#F7FAF7] p-3">
                        <p className="text-xs text-slate-400">Start Date</p>
                        <p className="mt-1 text-sm font-semibold text-slate-700">
                          {formatDate(project.startDate)}
                        </p>
                      </div>

                      <div className="rounded-xl bg-[#F7FAF7] p-3">
                        <p className="text-xs text-slate-400">Deadline</p>
                        <p className="mt-1 text-sm font-semibold text-slate-700">
                          {formatDate(project.deadline)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-slate-500">
                        Deadline Status
                      </span>

                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-bold ${deadlineStyles[deadlineStatus]}`}
                      >
                        {deadlineStatus}
                      </span>
                    </div>

                    {/* PROGRESS */}
                    <div className="mt-6 rounded-2xl bg-[#F5F9F5] p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-600">
                          Project Progress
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

                      <div className="mt-5">
                        <div className="mb-2 flex justify-between">
                          <label
                            htmlFor={`project-progress-${project._id}`}
                            className="text-xs font-medium text-slate-500"
                          >
                            Adjust progress
                          </label>

                          <span className="text-xs font-semibold text-green-800">
                            {currentProgress}%
                          </span>
                        </div>

                        <input
                          id={`project-progress-${project._id}`}
                          type="range"
                          min="0"
                          max="100"
                          step="5"
                          value={currentProgress}
                          disabled={savingProgress === project._id}
                          onChange={(e) =>
                            handleProgressDraft(project._id, e.target.value)
                          }
                          className="h-2 w-full cursor-pointer accent-green-700 disabled:cursor-not-allowed"
                        />

                        <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                          <span>0%</span>
                          <span>50%</span>
                          <span>100%</span>
                        </div>

                        {hasProgressChanges && (
                          <button
                            onClick={() => handleProgressSave(project)}
                            disabled={savingProgress === project._id}
                            className="mt-4 w-full rounded-lg bg-green-800 py-2.5 text-xs font-bold text-white transition hover:bg-green-900 disabled:opacity-60"
                          >
                            {savingProgress === project._id
                              ? "Saving Progress..."
                              : "Save Progress"}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* TECHNOLOGIES */}
                    {project.technologies?.length > 0 && (
                      <div className="mt-5">
                        <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                          Technologies Used
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {project.technologies.map((tech, index) => (
                            <span
                              key={`${tech}-${index}`}
                              className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* MILESTONES */}
                    {totalMilestones > 0 && (
                      <div className="mt-6 border-t border-slate-100 pt-5">
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-bold text-green-950">
                              Project Milestones
                            </h4>
                            <p className="mt-1 text-xs text-slate-400">
                              Track your smaller targets.
                            </p>
                          </div>

                          <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-800">
                            {completedMilestones}/{totalMilestones}
                          </span>
                        </div>

                        <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-green-50">
                          <div
                            className="h-full rounded-full bg-green-600 transition-all duration-500"
                            style={{
                              width: `${(completedMilestones / totalMilestones) * 100}%`,
                            }}
                          />
                        </div>

                        <div className="space-y-3">
                          {project.milestones.map((milestone) => (
                            <label
                              key={milestone._id}
                              className={`flex items-start gap-3 rounded-xl border p-3 transition ${
                                milestone.completed
                                  ? "border-green-100 bg-green-50/50"
                                  : "border-slate-100 bg-white hover:bg-slate-50"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={milestone.completed}
                                disabled={savingMilestone === milestone._id}
                                onChange={() =>
                                  handleMilestoneToggle(project, milestone._id)
                                }
                                className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-green-700"
                              />

                              <span className="min-w-0 flex-1">
                                <span
                                  className={`block text-sm font-medium ${
                                    milestone.completed
                                      ? "text-slate-400 line-through"
                                      : "text-slate-700"
                                  }`}
                                >
                                  {milestone.title}
                                </span>

                                {milestone.dueDate && (
                                  <span className="mt-1 block text-xs text-slate-400">
                                    Due: {formatDate(milestone.dueDate)}
                                  </span>
                                )}
                              </span>

                              {milestone.completed && (
                                <span className="text-sm font-bold text-green-700">
                                  ✓
                                </span>
                              )}
                            </label>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* LINKS */}
                    {(project.githubUrl || project.liveUrl) && (
                      <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-200"
                          >
                            <span>⌘</span>
                            GitHub Repository ↗
                          </a>
                        )}

                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-xs font-bold text-green-800 transition hover:bg-green-100"
                          >
                            <span>↗</span>
                            Live Demo
                          </a>
                        )}
                      </div>
                    )}

                    {/* ACTION BUTTONS */}
                    <div className="mt-auto flex gap-3 border-t border-slate-100 pt-5">
                      <button
                        type="button"
                        onClick={() => handleEdit(project)}
                        className="flex-1 rounded-xl border border-green-200 py-2.5 text-sm font-bold text-green-800 transition hover:bg-green-50"
                      >
                        ✏️ Edit Project
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(project._id)}
                        className="flex-1 rounded-xl border border-red-100 py-2.5 text-sm font-bold text-red-600 transition hover:border-red-200 hover:bg-red-50"
                      >
                        🗑 Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* BOTTOM BANNER */}
      {!loading && projects.length > 0 && (
        <section className="relative overflow-hidden rounded-2xl border border-green-100 bg-gradient-to-r from-green-50 to-white p-6 md:p-8">
          <div className="relative z-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-green-700">
                Keep Building
              </p>

              <h3 className="mt-2 text-xl font-bold text-green-950">
                Every great project starts with an idea.
              </h3>

              <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">
                Keep working on your projects, complete your milestones, and
                turn your plans into real achievements.
              </p>
            </div>

            <div className="text-5xl opacity-80">🌱</div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Projects;
