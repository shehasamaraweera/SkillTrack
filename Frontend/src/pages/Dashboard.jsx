import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import "./Dashboard.css";

const images = {
  hero: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1600&auto=format&fit=crop&q=85",
  coding:
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=700&auto=format&fit=crop&q=85",
  design:
    "https://images.unsplash.com/photo-1558655146-d09347e92766?w=700&auto=format&fit=crop&q=85",
  learning:
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=700&auto=format&fit=crop&q=85",
  project:
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=700&auto=format&fit=crop&q=85",
  books:
    "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=700&auto=format&fit=crop&q=85",
};

const imageForProject = (category = "") => {
  const value = String(category).toLowerCase();

  if (value.includes("design") || value.includes("ui")) {
    return images.design;
  }

  if (
    value.includes("web") ||
    value.includes("software") ||
    value.includes("programming")
  ) {
    return images.coding;
  }

  return images.project;
};

const imageForResource = (type = "") => {
  const value = String(type).toLowerCase();

  if (value.includes("book") || value.includes("article")) {
    return images.books;
  }

  if (value.includes("course") || value.includes("video")) {
    return images.learning;
  }

  return images.design;
};

const imageForGoal = (category = "") => {
  const value = String(category).toLowerCase();

  if (
    value.includes("programming") ||
    value.includes("coding") ||
    value.includes("software") ||
    value.includes("computer science")
  ) {
    return images.coding;
  }

  if (
    value.includes("design") ||
    value.includes("ui") ||
    value.includes("creative")
  ) {
    return images.design;
  }

  if (
    value.includes("development") ||
    value.includes("web") ||
    value.includes("mern")
  ) {
    return images.hero;
  }

  if (
    value.includes("learning") ||
    value.includes("education") ||
    value.includes("study") ||
    value.includes("reading")
  ) {
    return images.books;
  }

  return images.learning;
};

const getArray = (response, keys = []) => {
  const data = response?.data;

  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  return [];
};

const formatDate = (value) => {
  if (!value) return "No date";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "No date";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";

  return "Good evening";
};

const getInitials = (name = "User") => {
  return String(name)
    .trim()
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
};

const Dashboard = () => {
  const [goals, setGoals] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [resources, setResources] = useState([]);
  const [projects, setProjects] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");

    const endpoints = [
      "/api/goals",
      "/api/tasks",
      "/api/resources",
      "/api/projects",
      "/api/analytics",
    ];

    try {
      const results = await Promise.allSettled(
        endpoints.map((endpoint) => API.get(endpoint)),
      );

      const [
        goalResult,
        taskResult,
        resourceResult,
        projectResult,
        analyticsResult,
      ] = results;

      const failures = results.filter((result) => result.status === "rejected");

      if (goalResult.status === "fulfilled") {
        setGoals(getArray(goalResult.value, ["goals"]));
      }

      if (taskResult.status === "fulfilled") {
        setTasks(getArray(taskResult.value, ["tasks"]));
      }

      if (resourceResult.status === "fulfilled") {
        setResources(getArray(resourceResult.value, ["resources"]));
      }

      if (projectResult.status === "fulfilled") {
        setProjects(getArray(projectResult.value, ["projects"]));
      }

      if (analyticsResult.status === "fulfilled") {
        setAnalytics(
          analyticsResult.value.data?.analytics ||
            analyticsResult.value.data ||
            null,
        );
      }

      if (failures.length === endpoints.length) {
        setError(
          "Unable to load dashboard data. Please check your connection.",
        );
      }
    } catch {
      setError("Something went wrong while loading your dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const completedGoals = goals.filter(
    (goal) => goal.status === "Completed",
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed",
  ).length;

  const completedProjects = projects.filter(
    (project) => project.status === "Completed",
  ).length;

  const activeGoals = goals.filter((goal) => goal.status !== "Completed");

  const pendingTasks = tasks.filter((task) => task.status !== "Completed");

  const learningResources = resources.filter(
    (resource) => resource.status === "Learning",
  );

  const totalItems =
    goals.length + tasks.length + resources.length + projects.length;

  const completedItems =
    completedGoals +
    completedTasks +
    resources.filter((resource) => resource.status === "Completed").length +
    completedProjects;

  const overallProgress = totalItems
    ? Math.round((completedItems / totalItems) * 100)
    : 0;

  const stats = [
    {
      title: "Learning Goals",
      value: goals.length,
      subtitle: `${activeGoals.length} currently active`,
      icon: "◎",
      color: "green",
      link: "/goals",
    },
    {
      title: "Total Tasks",
      value: tasks.length,
      subtitle: `${pendingTasks.length} remaining`,
      icon: "☑",
      color: "orange",
      link: "/tasks",
    },
    {
      title: "Resources",
      value: resources.length,
      subtitle: `${learningResources.length} in progress`,
      icon: "▤",
      color: "purple",
      link: "/resources",
    },
    {
      title: "Projects",
      value: projects.length,
      subtitle: `${completedProjects} completed`,
      icon: "⌘",
      color: "blue",
      link: "/projects",
    },
  ];

  const upcomingTasks = useMemo(() => {
    return tasks
      .filter((task) => task.status !== "Completed")
      .filter((task) => {
        if (!task.dueDate) return false;

        const date = new Date(task.dueDate);
        return !Number.isNaN(date.getTime());
      })
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);
  }, [tasks]);

  const weeklyData = useMemo(() => {
    const today = new Date();

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));

      const count = [...goals, ...tasks, ...resources, ...projects].filter(
        (item) => {
          const itemDate = new Date(item.updatedAt || item.createdAt);

          return (
            !Number.isNaN(itemDate.getTime()) &&
            itemDate.toDateString() === date.toDateString()
          );
        },
      ).length;

      return {
        day: date.toLocaleDateString("en-US", {
          weekday: "short",
        }),
        count,
        today: index === 6,
      };
    });
  }, [goals, tasks, resources, projects]);

  const maxWeeklyCount = Math.max(1, ...weeklyData.map((day) => day.count));

  const recentActivities = useMemo(() => {
    if (Array.isArray(analytics?.recentActivities)) {
      return analytics.recentActivities.slice(0, 5);
    }

    return [...goals, ...tasks, ...resources, ...projects]
      .sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt || 0) -
          new Date(a.updatedAt || a.createdAt || 0),
      )
      .slice(0, 5);
  }, [analytics, goals, tasks, resources, projects]);

  const activityIcon = (item) => {
    const type = (
      item.type ||
      item.itemType ||
      item.module ||
      ""
    ).toLowerCase();

    if (type.includes("goal")) return "◎";
    if (type.includes("task")) return "☑";
    if (type.includes("resource")) return "▤";
    if (type.includes("project")) return "⌘";

    return "✦";
  };

  const activityName = (item) => {
    return item.title || item.name || "Updated an item";
  };

  const goalProgress = (goal) => {
    return Math.min(100, Math.max(0, Number(goal.progress) || 0));
  };

  if (loading) {
    return (
      <div className="st-loading">
        <div className="st-loader"></div>
        <h3>Preparing your workspace...</h3>
        <p>Getting everything ready for you.</p>
      </div>
    );
  }

  return (
    <div className="st-dashboard">
      {/* PAGE HEADER */}
      <header className="st-page-header">
        <div>
          <div className="st-breadcrumb">
            WORKSPACE <span>/</span> DASHBOARD
          </div>

          <h1>Dashboard</h1>
          <p>Your personal learning and productivity space.</p>
        </div>

        <div className="st-header-right">
          <div className="st-live-date">
            <span>◷</span>

            <div>
              <strong>
                {currentTime.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </strong>

              <small>
                {currentTime.toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                })}
              </small>
            </div>
          </div>

          <div className="st-avatar">{getInitials(user.name)}</div>
        </div>
      </header>

      {error && (
        <div className="st-error">
          {error}
          <button onClick={fetchDashboardData}>Retry</button>
        </div>
      )}

      {/* HERO BANNER */}
      <section className="st-hero">
        <div className="st-hero-content">
          <span className="st-hero-label">
            <span className="st-live-dot"></span>
            YOUR PERSONAL WORKSPACE
          </span>

          <h2>
            {getGreeting()},
            <br />
            <span>{user.name?.split(" ")[0] || "Learner"}!</span>
          </h2>

          <p>
            Every small step brings you closer to your goals. Keep learning,
            keep building, and make today count.
          </p>

          <div className="st-hero-actions">
            <Link to="/goals" className="st-hero-button">
              Explore my goals <span>↗</span>
            </Link>

            <Link to="/analytics" className="st-hero-secondary">
              View analytics
            </Link>
          </div>
        </div>

        <div className="st-hero-image">
          <img src={images.hero} alt="Modern creative workspace" />

          <div className="st-image-overlay"></div>

          <div className="st-hero-floating">
            <span className="st-floating-icon">✦</span>

            <div>
              <strong>{overallProgress}%</strong>
              <small>Overall completion</small>
            </div>
          </div>

          <div className="st-hero-decoration">S</div>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="st-stats-grid">
        {stats.map((stat, index) => (
          <Link
            to={stat.link}
            className={`st-stat-card st-${stat.color}`}
            key={stat.title}
            style={{ animationDelay: `${index * 80}ms` }}
          >
            <div className="st-stat-top">
              <span className="st-stat-icon">{stat.icon}</span>
              <span className="st-stat-arrow">↗</span>
            </div>

            <h3>{stat.value.toString().padStart(2, "0")}</h3>
            <strong>{stat.title}</strong>
            <p>{stat.subtitle}</p>

            <div className="st-stat-decoration"></div>
          </Link>
        ))}
      </section>

      {/* PRODUCTIVITY AND PROGRESS */}
      <section className="st-main-grid">
        <div className="st-card st-chart-card">
          <div className="st-section-heading">
            <div>
              <span className="st-section-label">YOUR ACTIVITY</span>
              <h3>Productivity overview</h3>
              <p>Records created or updated over the last seven days</p>
            </div>

            <Link to="/analytics" className="st-view-link">
              Details ↗
            </Link>
          </div>

          <div className="st-chart-summary">
            <div>
              <strong>
                {weeklyData.reduce((sum, day) => sum + day.count, 0)}
              </strong>

              <span>Activity records this week</span>
            </div>

            <span className="st-chart-badge">LAST 7 DAYS</span>
          </div>

          <div className="st-chart">
            {weeklyData.map((day) => (
              <div className="st-chart-column" key={day.day}>
                <div className="st-chart-bar-area">
                  <span className="st-chart-value">{day.count || ""}</span>

                  <div
                    className={`st-chart-bar ${
                      day.today ? "st-chart-today" : ""
                    }`}
                    style={{
                      height: `${Math.max(
                        8,
                        (day.count / maxWeeklyCount) * 100,
                      )}%`,
                    }}
                    title={`${day.count} records`}
                  ></div>
                </div>

                <span className={day.today ? "st-day-active" : ""}>
                  {day.day}
                </span>
              </div>
            ))}
          </div>

          <div className="st-chart-footer">
            <span>
              <i className="st-chart-dot"></i>
              Your recorded activity
            </span>

            <span>Updates from all modules</span>
          </div>
        </div>

        <div className="st-card st-progress-card">
          <div className="st-section-heading">
            <div>
              <span className="st-section-label">YOUR JOURNEY</span>
              <h3>Overall progress</h3>
              <p>Completed records across your workspace</p>
            </div>
          </div>

          <div className="st-progress-circle">
            <svg viewBox="0 0 180 180">
              <circle className="st-circle-background" cx="90" cy="90" r="72" />

              <circle
                className="st-circle-progress"
                cx="90"
                cy="90"
                r="72"
                style={{
                  strokeDasharray: `${(overallProgress / 100) * 452} 452`,
                }}
              />
            </svg>

            <div className="st-circle-content">
              <strong>{overallProgress}%</strong>
              <span>Completed</span>
            </div>
          </div>

          <div className="st-progress-details">
            <div>
              <span>
                <i className="st-green-dot"></i> Completed
              </span>
              <strong>{completedItems}</strong>
            </div>

            <div>
              <span>
                <i className="st-grey-dot"></i> Remaining
              </span>
              <strong>{Math.max(0, totalItems - completedItems)}</strong>
            </div>
          </div>

          <Link to="/analytics" className="st-progress-link">
            See full performance <span>→</span>
          </Link>
        </div>
      </section>

      {/* LEARNING GOALS */}
      <section className="st-card st-goals-section">
        <div className="st-section-heading">
          <div>
            <span className="st-section-label">KEEP MOVING FORWARD</span>

            <h3>Your learning goals</h3>
            <p>Track the progress of your personal development goals.</p>
          </div>

          <Link to="/goals" className="st-view-link">
            View all goals ↗
          </Link>
        </div>

        {goals.length === 0 ? (
          <div className="st-empty">
            <span>◎</span>
            <h4>Your next achievement starts here.</h4>
            <p>Create your first learning goal to see it here.</p>
            <Link to="/goals">Create a goal →</Link>
          </div>
        ) : (
          <div className="st-goal-grid">
            {goals.slice(0, 3).map((goal, index) => (
              <Link
                to="/goals"
                className="st-goal-card"
                key={goal._id || index}
              >
                {/* GOAL IMAGE */}
                <div className="st-goal-art">
                  <img
                    src={imageForGoal(goal.category)}
                    alt={`${goal.category || "Learning"} goal`}
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = images.hero;
                    }}
                  />

                  <div className="st-goal-image-overlay"></div>

                  <span className="st-goal-number">0{index + 1}</span>

                  <span className="st-goal-category">
                    {goal.category || "PERSONAL GROWTH"}
                  </span>

                  <span className="st-goal-image-icon">
                    {["◎", "✦", "◈"][index]}
                  </span>
                </div>

                {/* GOAL INFORMATION */}
                <div className="st-goal-body">
                  <div className="st-goal-title-row">
                    <h4>{goal.title}</h4>
                    <strong>{goalProgress(goal)}%</strong>
                  </div>

                  {goal.description && (
                    <p className="st-goal-description">{goal.description}</p>
                  )}

                  <div className="st-progress-track">
                    <span
                      style={{
                        width: `${goalProgress(goal)}%`,
                      }}
                    ></span>
                  </div>

                  <div className="st-goal-footer">
                    <span>{goal.status || "Not Started"}</span>
                    <span>{formatDate(goal.targetDate)}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* PROJECT GALLERY */}
      <section className="st-project-section">
        <div className="st-section-heading">
          <div>
            <span className="st-section-label">BUILD SOMETHING GREAT</span>

            <h3>Your project space</h3>
            <p>A visual overview of the things you are working on.</p>
          </div>

          <Link to="/projects" className="st-view-link">
            All projects ↗
          </Link>
        </div>

        {projects.length === 0 ? (
          <div className="st-card st-empty">
            <span>⌘</span>
            <h4>Your project gallery is waiting.</h4>
            <p>Add your projects and track their progress here.</p>
            <Link to="/projects">Create a project →</Link>
          </div>
        ) : (
          <div className="st-project-grid">
            {projects.slice(0, 3).map((project, index) => (
              <Link
                to="/projects"
                className="st-project-card"
                key={project._id || index}
              >
                <div className="st-project-image">
                  <img
                    src={imageForProject(project.category)}
                    alt={project.title}
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = images.project;
                    }}
                  />

                  <span className="st-project-number">0{index + 1}</span>

                  <span className="st-project-status">
                    {project.status || "Planning"}
                  </span>
                </div>

                <div className="st-project-content">
                  <div className="st-project-category">
                    {project.category || "PERSONAL PROJECT"}
                  </div>

                  <h4>{project.title}</h4>

                  <p>
                    {project.description ||
                      "A project in your personal development journey."}
                  </p>

                  <div className="st-project-progress">
                    <div>
                      <span>Progress</span>
                      <strong>
                        {Math.min(
                          100,
                          Math.max(0, Number(project.progress) || 0),
                        )}
                        %
                      </strong>
                    </div>

                    <div className="st-progress-track">
                      <span
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(0, Number(project.progress) || 0),
                          )}%`,
                        }}
                      ></span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* TASKS AND RESOURCES */}
      <section className="st-bottom-grid">
        <div className="st-card st-task-card">
          <div className="st-section-heading">
            <div>
              <span className="st-section-label">STAY ORGANIZED</span>
              <h3>Upcoming tasks</h3>
            </div>

            <Link to="/tasks" className="st-view-link">
              View all ↗
            </Link>
          </div>

          {upcomingTasks.length === 0 ? (
            <div className="st-small-empty">
              <span>☑</span>
              <p>No upcoming dated tasks.</p>
              <Link to="/tasks">Add a task →</Link>
            </div>
          ) : (
            <div className="st-task-list">
              {upcomingTasks.map((task, index) => (
                <Link
                  to="/tasks"
                  className="st-task-item"
                  key={task._id || index}
                >
                  <span className="st-task-check">✓</span>

                  <span className="st-task-info">
                    <strong>{task.title}</strong>
                    <small>
                      {task.category || "General"} · {task.priority || "Medium"}{" "}
                      priority
                    </small>
                  </span>

                  <span className="st-task-date">
                    {formatDate(task.dueDate)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="st-card st-resource-card">
          <div className="st-section-heading">
            <div>
              <span className="st-section-label">KEEP EXPLORING</span>
              <h3>Continue learning</h3>
            </div>

            <Link to="/resources" className="st-view-link">
              Library ↗
            </Link>
          </div>

          {resources.length === 0 ? (
            <div className="st-small-empty">
              <span>▤</span>
              <p>Your learning library is empty.</p>
              <Link to="/resources">Add resources →</Link>
            </div>
          ) : (
            <div className="st-resource-list">
              {resources.slice(0, 3).map((resource, index) => (
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="st-resource-item"
                  key={resource._id || index}
                >
                  <img
                    src={imageForResource(resource.type)}
                    alt=""
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = images.books;
                    }}
                  />

                  <span>
                    <strong>{resource.title}</strong>
                    <small>
                      {resource.type || "Resource"} · {resource.status}
                    </small>
                  </span>

                  <b>↗</b>
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* RECENT ACTIVITY */}
      <section className="st-card st-activity-section">
        <div className="st-section-heading">
          <div>
            <span className="st-section-label">YOUR WORKSPACE HISTORY</span>

            <h3>Recent activity</h3>
            <p>Your latest updates across SkillTrack.</p>
          </div>

          <Link to="/analytics" className="st-view-link">
            Analytics ↗
          </Link>
        </div>

        {recentActivities.length === 0 ? (
          <div className="st-small-empty">
            <span>✦</span>
            <p>Your recent activity will appear here.</p>
          </div>
        ) : (
          <div className="st-activity-list">
            {recentActivities.map((item, index) => (
              <div className="st-activity-item" key={item._id || index}>
                <span className="st-activity-icon">{activityIcon(item)}</span>

                <div>
                  <strong>{activityName(item)}</strong>
                  <small>
                    {item.type ||
                      item.itemType ||
                      item.module ||
                      "Workspace update"}
                  </small>
                </div>

                <span className="st-activity-date">
                  {formatDate(item.updatedAt || item.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* FINAL BANNER */}
      <section className="st-final-banner">
        <div>
          <span>YOUR NEXT CHAPTER STARTS NOW</span>
          <h3>Learn something. Build something. Become better.</h3>
          <p>Make every day a step towards the future you want.</p>
        </div>

        <Link to="/goals">
          Set your next goal <span>↗</span>
        </Link>

        <div className="st-final-decoration">✦</div>
      </section>
    </div>
  );
};

export default Dashboard;
