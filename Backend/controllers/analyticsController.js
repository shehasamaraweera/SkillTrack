const Goal = require("../models/Goal");
const Task = require("../models/Task");
const Resource = require("../models/Resource");
const Project = require("../models/Project");

const getAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get all user data
    const [goals, tasks, resources, projects] = await Promise.all([
      Goal.find({ user: userId }).sort({ updatedAt: -1 }),
      Task.find({ user: userId }).sort({ updatedAt: -1 }),
      Resource.find({ user: userId }).sort({ updatedAt: -1 }),
      Project.find({ user: userId }).sort({ updatedAt: -1 }),
    ]);

    // Goal statistics
    const goalStats = {
      total: goals.length,
      completed: goals.filter((goal) => goal.status === "Completed").length,
      inProgress: goals.filter((goal) => goal.status === "In Progress").length,
      notStarted: goals.filter((goal) => goal.status === "Not Started").length,
      averageProgress: goals.length
        ? Math.round(
            goals.reduce((total, goal) => total + goal.progress, 0) /
              goals.length,
          )
        : 0,
    };

    // Task statistics
    const taskStats = {
      total: tasks.length,
      completed: tasks.filter((task) => task.status === "Completed").length,
      pending: tasks.filter((task) => task.status === "Pending").length,
      inProgress: tasks.filter((task) => task.status === "In Progress").length,
      highPriority: tasks.filter((task) => task.priority === "High").length,
    };

    // Resource statistics
    const resourceStats = {
      total: resources.length,
      completed: resources.filter((resource) => resource.status === "Completed")
        .length,
      learning: resources.filter((resource) => resource.status === "Learning")
        .length,
      toLearn: resources.filter((resource) => resource.status === "To Learn")
        .length,
    };

    // Project statistics
    const projectStats = {
      total: projects.length,
      completed: projects.filter((project) => project.status === "Completed")
        .length,
      inProgress: projects.filter((project) => project.status === "In Progress")
        .length,
      planning: projects.filter((project) => project.status === "Planning")
        .length,
      onHold: projects.filter((project) => project.status === "On Hold").length,
      averageProgress: projects.length
        ? Math.round(
            projects.reduce((total, project) => total + project.progress, 0) /
              projects.length,
          )
        : 0,
    };

    // Overall statistics
    const overallStats = {
      totalItems:
        goals.length + tasks.length + resources.length + projects.length,

      completedItems:
        goalStats.completed +
        taskStats.completed +
        resourceStats.completed +
        projectStats.completed,

      totalGoals: goalStats.total,
      totalTasks: taskStats.total,
      totalResources: resourceStats.total,
      totalProjects: projectStats.total,
    };

    overallStats.completionRate =
      overallStats.totalItems > 0
        ? Math.round(
            (overallStats.completedItems / overallStats.totalItems) * 100,
          )
        : 0;

    // Recent activity from all modules
    const recentActivities = [
      ...goals.map((item) => ({
        id: item._id,
        title: item.title,
        type: "Goal",
        status: item.status,
        updatedAt: item.updatedAt,
      })),

      ...tasks.map((item) => ({
        id: item._id,
        title: item.title,
        type: "Task",
        status: item.status,
        updatedAt: item.updatedAt,
      })),

      ...resources.map((item) => ({
        id: item._id,
        title: item.title,
        type: "Resource",
        status: item.status,
        updatedAt: item.updatedAt,
      })),

      ...projects.map((item) => ({
        id: item._id,
        title: item.title,
        type: "Project",
        status: item.status,
        updatedAt: item.updatedAt,
      })),
    ]
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 8);

    res.status(200).json({
      overallStats,
      goalStats,
      taskStats,
      resourceStats,
      projectStats,
      recentActivities,
    });
  } catch (error) {
    console.error("Analytics error:", error.message);

    res.status(500).json({
      message: "Unable to load analytics data.",
    });
  }
};

module.exports = { getAnalytics };
