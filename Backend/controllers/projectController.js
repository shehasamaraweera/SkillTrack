const mongoose = require("mongoose");
const Project = require("../models/Project");

const validStatuses = ["Planning", "In Progress", "On Hold", "Completed"];

const validateUrl = (value) => {
  if (!value) return true;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

// Create project
const createProject = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      startDate,
      deadline,
      status,
      progress,
      technologies,
      githubUrl,
      liveUrl,
      milestones,
    } = req.body;

    if (!title || !deadline) {
      return res.status(400).json({
        message: "Project title and deadline are required.",
      });
    }

    if (
      progress !== undefined &&
      (!Number.isFinite(Number(progress)) ||
        Number(progress) < 0 ||
        Number(progress) > 100)
    ) {
      return res.status(400).json({
        message: "Progress must be between 0 and 100.",
      });
    }

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid project status.",
      });
    }

    if (!validateUrl(githubUrl) || !validateUrl(liveUrl)) {
      return res.status(400).json({
        message: "Please enter valid HTTP or HTTPS links.",
      });
    }

    const project = await Project.create({
      user: req.user.id,
      title,
      description,
      category,
      startDate: startDate || undefined,
      deadline,
      status,
      progress,
      technologies: Array.isArray(technologies) ? technologies : [],
      githubUrl,
      liveUrl,
      milestones: Array.isArray(milestones) ? milestones : [],
    });

    res.status(201).json({
      message: "Project created successfully!",
      project,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get logged-in user's projects
const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      user: req.user.id,
    }).sort({ updatedAt: -1 });

    res.status(200).json(projects);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Update project
const updateProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid project ID.",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "startDate",
      "deadline",
      "status",
      "progress",
      "technologies",
      "githubUrl",
      "liveUrl",
      "milestones",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (
      updates.progress !== undefined &&
      (!Number.isFinite(Number(updates.progress)) ||
        Number(updates.progress) < 0 ||
        Number(updates.progress) > 100)
    ) {
      return res.status(400).json({
        message: "Progress must be between 0 and 100.",
      });
    }

    if (updates.status && !validStatuses.includes(updates.status)) {
      return res.status(400).json({
        message: "Invalid project status.",
      });
    }

    if (updates.githubUrl !== undefined && !validateUrl(updates.githubUrl)) {
      return res.status(400).json({
        message: "Invalid GitHub URL.",
      });
    }

    if (updates.liveUrl !== undefined && !validateUrl(updates.liveUrl)) {
      return res.status(400).json({
        message: "Invalid live project URL.",
      });
    }

    const project = await Project.findOneAndUpdate(
      {
        _id: id,
        user: req.user.id,
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!project) {
      return res.status(404).json({
        message: "Project not found.",
      });
    }

    res.status(200).json({
      message: "Project updated successfully!",
      project,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Delete project
const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid project ID.",
      });
    }

    const project = await Project.findOneAndDelete({
      _id: id,
      user: req.user.id,
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found.",
      });
    }

    res.status(200).json({
      message: "Project deleted successfully!",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createProject,
  getProjects,
  updateProject,
  deleteProject,
};
