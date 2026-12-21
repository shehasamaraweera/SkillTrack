import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const Analytics = () => {
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchAnalytics = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await API.get("/api/analytics");
      setAnalytics(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load analytics.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Unknown date";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-800";
      case "In Progress":
      case "Learning":
        return "bg-blue-100 text-blue-800";
      case "On Hold":
        return "bg-amber-100 text-amber-800";
      case "Pending":
      case "To Learn":
      case "Not Started":
      case "Planning":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case "Goal":
        return "🎯";
      case "Task":
        return "✓";
      case "Resource":
        return "📚";
      case "Project":
        return "💻";
      default:
        return "•";
    }
  };

  const clamp = (value) => Math.min(100, Math.max(0, Number(value) || 0));

  const CircularProgress = ({ value }) => {
    const percentage = clamp(value);
    const circumference = 2 * Math.PI * 48;
    const offset = circumference - (percentage / 100) * circumference;

    return (
      <div className="relative flex h-44 w-44 items-center justify-center">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle
            cx="60"
            cy="60"
            r="48"
            stroke="rgba(255,255,255,0.15)"
            strokeWidth="10"
            fill="none"
          />

          <circle
            cx="60"
            cy="60"
            r="48"
            stroke="#A7F3D0"
            strokeWidth="10"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        <div className="absolute text-center">
          <p className="text-4xl font-extrabold text-white">{percentage}%</p>
          <p className="mt-1 text-xs font-medium text-green-100">Completed</p>
        </div>
      </div>
    );
  };

  const StatCard = ({ title, value, subtitle, icon, color, link }) => (
    <button
      type="button"
      onClick={() => navigate(link)}
      className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-xl"
    >
      <div
        className={`absolute -right-7 -top-7 h-24 w-24 rounded-full opacity-50 transition-transform duration-500 group-hover:scale-150 ${color}`}
      />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>

          <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-[#123B2A]">
            {value ?? 0}
          </h3>

          <p className="mt-2 text-xs text-gray-400">{subtitle}</p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF2EC] text-2xl transition group-hover:scale-110">
          {icon}
        </div>
      </div>

      <div className="relative mt-5 flex items-center gap-2 text-xs font-bold text-[#1B5E3B]">
        View details{" "}
        <span className="transition-transform group-hover:translate-x-1">
          →
        </span>
      </div>
    </button>
  );

  const ProgressBar = ({ value, color = "bg-[#1B5E3B]" }) => (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
      <div
        className={`h-full rounded-full transition-all duration-1000 ease-out ${color}`}
        style={{ width: `${clamp(value)}%` }}
      />
    </div>
  );

  const BreakdownRow = ({ label, value, total, color }) => {
    const percentage = total ? Math.round((value / total) * 100) : 0;

    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-medium text-gray-600">{label}</span>
          <span className="font-bold text-[#123B2A]">
            {value ?? 0}
            <span className="ml-1 text-xs font-normal text-gray-400">
              ({percentage}%)
            </span>
          </span>
        </div>

        <ProgressBar value={percentage} color={color} />
      </div>
    );
  };

  const SectionHeader = ({ eyebrow, title, description }) => (
    <div className="mb-5">
      <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#1B5E3B]">
        {eyebrow}
      </p>
      <h2 className="mt-1 text-xl font-extrabold text-[#123B2A] md:text-2xl">
        {title}
      </h2>
      {description && (
        <p className="mt-1 text-sm text-gray-500">{description}</p>
      )}
    </div>
  );

  // Loading screen
  if (loading) {
    return (
      <div className="space-y-7 animate-pulse">
        <div className="h-24 rounded-2xl bg-gray-200" />
        <div className="h-64 rounded-3xl bg-gray-200" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-36 rounded-2xl bg-gray-200" />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {[1, 2].map((item) => (
            <div key={item} className="h-64 rounded-2xl bg-gray-200" />
          ))}
        </div>
      </div>
    );
  }

  // Error screen
  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="w-full max-w-md rounded-3xl border border-red-100 bg-white p-8 text-center shadow-lg">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-3xl">
            ⚠️
          </div>

          <h2 className="mt-5 text-xl font-bold text-[#123B2A]">
            Analytics unavailable
          </h2>

          <p className="mt-2 text-sm text-gray-500">{error}</p>

          <button
            onClick={() => fetchAnalytics()}
            className="mt-6 rounded-xl bg-[#1B5E3B] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#123B2A]"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!analytics) return null;

  const overall = analytics.overallStats || {};
  const goals = analytics.goalStats || {};
  const tasks = analytics.taskStats || {};
  const resources = analytics.resourceStats || {};
  const projects = analytics.projectStats || {};
  const activities = analytics.recentActivities || [];

  const totalItems = overall.totalItems || 0;
  const completedItems = overall.completedItems || 0;
  const completionRate = clamp(overall.completionRate);

  const pendingItems = Math.max(0, totalItems - completedItems);

  const insights = [
    {
      icon: "🎯",
      title: "Learning goals",
      description:
        goals.total > 0
          ? `${goals.completed || 0} of ${goals.total} goals completed.`
          : "Add your first learning goal to start tracking progress.",
    },
    {
      icon: "⚡",
      title: "Task productivity",
      description:
        tasks.total > 0
          ? `${tasks.completed || 0} tasks completed and ${tasks.pending || 0} still pending.`
          : "Create tasks to organise your daily work.",
    },
    {
      icon: "💻",
      title: "Project development",
      description:
        projects.total > 0
          ? `${projects.completed || 0} projects completed. Average progress is ${projects.averageProgress || 0}%.`
          : "Add a project to start tracking your development work.",
    },
    {
      icon: "📚",
      title: "Learning resources",
      description:
        resources.total > 0
          ? `${resources.completed || 0} resources completed out of ${resources.total}.`
          : "Save useful courses, articles and tutorials in your library.",
    },
  ];

  return (
    <div className="space-y-9 pb-10">
      {/* Heading */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-[#1B5E3B]">
            <span className="h-2 w-2 rounded-full bg-green-600" />
            Workspace / Analytics
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-[#123B2A] md:text-4xl">
            Your Performance
          </h1>

          <p className="mt-2 text-sm text-gray-500 md:text-base">
            A clear picture of your learning journey and productivity.
          </p>
        </div>

        <button
          onClick={() => fetchAnalytics(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 rounded-xl border border-green-200 bg-white px-5 py-3 text-sm font-bold text-[#1B5E3B] shadow-sm transition hover:bg-green-50 disabled:opacity-60"
        >
          <span className={refreshing ? "animate-spin" : ""}>↻</span>
          {refreshing ? "Refreshing..." : "Refresh Data"}
        </button>
      </header>

      {/* Hero overview */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#102F23] via-[#164B32] to-[#23734A] p-7 text-white shadow-xl shadow-green-950/10 md:p-9">
        <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-5 -top-16 h-60 w-60 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute bottom-0 right-1/3 h-40 w-40 rounded-full bg-green-300/10 blur-3xl" />

        <div className="relative grid grid-cols-1 items-center gap-8 md:grid-cols-2">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">
              <span className="h-2 w-2 animate-pulse rounded-full bg-green-300" />
              Your learning overview
            </div>

            <h2 className="mt-6 max-w-lg text-3xl font-extrabold leading-tight md:text-4xl">
              Every small step takes you closer to your goals.
            </h2>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-green-100/80">
              Track your goals, complete your tasks, explore resources and build
              meaningful projects.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-xs text-green-100/70">Completed items</p>
                <p className="mt-2 text-3xl font-extrabold">{completedItems}</p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-xs text-green-100/70">Remaining items</p>
                <p className="mt-2 text-3xl font-extrabold">{pendingItems}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center">
            <CircularProgress value={completionRate} />

            <p className="mt-3 text-sm font-semibold text-green-100">
              Overall completion rate
            </p>

            <p className="mt-1 text-xs text-green-100/60">
              Across all SkillTrack modules
            </p>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <SectionHeader
          eyebrow="At a glance"
          title="Workspace Overview"
          description="Your learning and productivity at a glance."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Learning Goals"
            value={overall.totalGoals}
            subtitle={`${goals.completed || 0} completed`}
            icon="🎯"
            color="bg-green-100"
            link="/goals"
          />

          <StatCard
            title="Tasks"
            value={overall.totalTasks}
            subtitle={`${tasks.completed || 0} completed`}
            icon="⚡"
            color="bg-amber-100"
            link="/tasks"
          />

          <StatCard
            title="Resources"
            value={overall.totalResources}
            subtitle={`${resources.completed || 0} completed`}
            icon="📚"
            color="bg-blue-100"
            link="/resources"
          />

          <StatCard
            title="Projects"
            value={overall.totalProjects}
            subtitle={`${projects.completed || 0} completed`}
            icon="💻"
            color="bg-purple-100"
            link="/projects"
          />
        </div>
      </section>

      {/* Progress charts */}
      <section>
        <SectionHeader
          eyebrow="Progress tracking"
          title="Your Development Journey"
          description="See how your goals and projects are progressing."
        />

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {/* Goals */}
          <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-lg md:p-7">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#123B2A]">
                  Learning Goals
                </h3>
                <p className="mt-1 text-xs text-gray-400">
                  Goal completion breakdown
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-2xl">
                🎯
              </div>
            </div>

            <div className="mb-7 flex items-center gap-5 rounded-2xl bg-[#F4F7F4] p-5">
              <div>
                <p className="text-xs font-medium text-gray-500">
                  Average progress
                </p>
                <p className="mt-1 text-4xl font-extrabold text-[#1B5E3B]">
                  {goals.averageProgress || 0}%
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  {goals.total || 0} total goals
                </p>
              </div>

              <div className="ml-auto w-24">
                <ProgressBar value={goals.averageProgress} />
              </div>
            </div>

            <div className="space-y-5">
              <BreakdownRow
                label="Completed"
                value={goals.completed}
                total={goals.total}
                color="bg-green-600"
              />
              <BreakdownRow
                label="In Progress"
                value={goals.inProgress}
                total={goals.total}
                color="bg-blue-500"
              />
              <BreakdownRow
                label="Not Started"
                value={goals.notStarted}
                total={goals.total}
                color="bg-gray-400"
              />
            </div>

            <button
              onClick={() => navigate("/goals")}
              className="mt-7 w-full rounded-xl border border-green-100 py-3 text-sm font-bold text-[#1B5E3B] transition hover:bg-green-50"
            >
              Manage Learning Goals →
            </button>
          </div>

          {/* Projects */}
          <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-lg md:p-7">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#123B2A]">
                  Project Development
                </h3>
                <p className="mt-1 text-xs text-gray-400">
                  Project completion breakdown
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-2xl">
                💻
              </div>
            </div>

            <div className="mb-7 flex items-center gap-5 rounded-2xl bg-[#F4F7F4] p-5">
              <div>
                <p className="text-xs font-medium text-gray-500">
                  Average progress
                </p>
                <p className="mt-1 text-4xl font-extrabold text-[#1B5E3B]">
                  {projects.averageProgress || 0}%
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  {projects.total || 0} total projects
                </p>
              </div>

              <div className="ml-auto w-24">
                <ProgressBar
                  value={projects.averageProgress}
                  color="bg-purple-600"
                />
              </div>
            </div>

            <div className="space-y-5">
              <BreakdownRow
                label="Completed"
                value={projects.completed}
                total={projects.total}
                color="bg-green-600"
              />
              <BreakdownRow
                label="In Progress"
                value={projects.inProgress}
                total={projects.total}
                color="bg-blue-500"
              />
              <BreakdownRow
                label="Planning"
                value={projects.planning}
                total={projects.total}
                color="bg-amber-500"
              />
              <BreakdownRow
                label="On Hold"
                value={projects.onHold}
                total={projects.total}
                color="bg-gray-400"
              />
            </div>

            <button
              onClick={() => navigate("/projects")}
              className="mt-7 w-full rounded-xl border border-green-100 py-3 text-sm font-bold text-[#1B5E3B] transition hover:bg-green-50"
            >
              Manage Projects →
            </button>
          </div>
        </div>
      </section>

      {/* Tasks and resources */}
      <section>
        <SectionHeader
          eyebrow="Daily productivity"
          title="Tasks & Resources"
          description="Understand how you manage your work and learning materials."
        />

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {/* Tasks */}
          <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#123B2A]">
                  Task Performance
                </h3>
                <p className="mt-1 text-xs text-gray-400">
                  Your task management summary
                </p>
              </div>
              <span className="text-3xl">⚡</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  label: "Total Tasks",
                  value: tasks.total,
                  color: "bg-gray-50",
                  text: "text-gray-800",
                },
                {
                  label: "Completed",
                  value: tasks.completed,
                  color: "bg-green-50",
                  text: "text-green-700",
                },
                {
                  label: "Pending",
                  value: tasks.pending,
                  color: "bg-amber-50",
                  text: "text-amber-700",
                },
                {
                  label: "In Progress",
                  value: tasks.inProgress,
                  color: "bg-blue-50",
                  text: "text-blue-700",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`${item.color} rounded-2xl p-5 transition hover:-translate-y-1`}
                >
                  <p className="text-xs font-medium text-gray-500">
                    {item.label}
                  </p>
                  <p className={`mt-2 text-3xl font-extrabold ${item.text}`}>
                    {item.value || 0}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-red-100 bg-red-50/70 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-gray-700">
                    High Priority Tasks
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Tasks that need extra attention
                  </p>
                </div>
                <p className="text-3xl font-extrabold text-red-600">
                  {tasks.highPriority || 0}
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate("/tasks")}
              className="mt-6 w-full rounded-xl bg-[#123B2A] py-3 text-sm font-bold text-white transition hover:bg-[#1B5E3B]"
            >
              Open Task Manager →
            </button>
          </div>

          {/* Resources */}
          <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#123B2A]">
                  Resource Library
                </h3>
                <p className="mt-1 text-xs text-gray-400">
                  Your learning material progress
                </p>
              </div>
              <span className="text-3xl">📚</span>
            </div>

            <div className="mb-7 rounded-2xl bg-[#F4F7F4] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Saved Resources
              </p>
              <p className="mt-2 text-4xl font-extrabold text-[#123B2A]">
                {resources.total || 0}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Total resources in your library
              </p>
            </div>

            <div className="space-y-6">
              <BreakdownRow
                label="Completed"
                value={resources.completed}
                total={resources.total}
                color="bg-green-600"
              />
              <BreakdownRow
                label="Currently Learning"
                value={resources.learning}
                total={resources.total}
                color="bg-blue-500"
              />
              <BreakdownRow
                label="To Learn"
                value={resources.toLearn}
                total={resources.total}
                color="bg-amber-500"
              />
            </div>

            <button
              onClick={() => navigate("/resources")}
              className="mt-7 w-full rounded-xl bg-[#123B2A] py-3 text-sm font-bold text-white transition hover:bg-[#1B5E3B]"
            >
              Explore Resources →
            </button>
          </div>
        </div>
      </section>

      {/* Productivity insights */}
      <section>
        <SectionHeader
          eyebrow="Your learning insights"
          title="Productivity Insights"
          description="A quick summary based on your current SkillTrack data."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {insights.map((insight, index) => (
            <div
              key={insight.title}
              className="group flex gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF2EC] text-2xl transition group-hover:scale-110">
                {insight.icon}
              </div>

              <div>
                <p className="font-bold text-[#123B2A]">{insight.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                  {insight.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent activity */}
      <section>
        <SectionHeader
          eyebrow="Latest updates"
          title="Recent Activity"
          description="Your latest changes across all SkillTrack modules."
        />

        <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
          {activities.length === 0 ? (
            <div className="p-12 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF2EC] text-3xl">
                📋
              </div>

              <h3 className="mt-4 font-bold text-[#123B2A]">No activity yet</h3>

              <p className="mt-2 text-sm text-gray-500">
                Start creating goals, tasks, resources and projects.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {activities.map((activity, index) => (
                <div
                  key={`${activity.type}-${activity.id}`}
                  className="group flex flex-wrap items-center justify-between gap-4 p-5 transition hover:bg-[#F8FAF8] md:px-7"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF2EC] text-xl transition group-hover:bg-green-100">
                      {getActivityIcon(activity.type)}

                      {index === 0 && (
                        <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-bold text-[#123B2A]">
                        {activity.title}
                      </p>

                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-400">
                        <span>{activity.type}</span>
                        <span>•</span>
                        <span>{formatDate(activity.updatedAt)}</span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-bold ${getStatusColor(activity.status)}`}
                  >
                    {activity.status || "Updated"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Bottom call to action */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#123B2A] to-[#28734A] p-7 text-white shadow-lg md:p-9">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border border-white/10" />

        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-200">
              Keep moving forward
            </p>

            <h2 className="mt-3 text-2xl font-extrabold md:text-3xl">
              Your next achievement starts today.
            </h2>

            <p className="mt-2 max-w-xl text-sm text-green-100/80">
              Make progress one goal, one task and one project at a time.
            </p>
          </div>

          <button
            onClick={() => navigate("/dashboard")}
            className="shrink-0 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-[#123B2A] shadow-lg transition hover:-translate-y-1 hover:bg-green-50"
          >
            Go to Dashboard →
          </button>
        </div>
      </section>
    </div>
  );
};

export default Analytics;
