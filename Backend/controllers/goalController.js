const Goal = require("../models/Goal");

// Create a new goal
const createGoal = async (req, res) => {
  try {
    const { title, description, category, targetDate } = req.body;

    if (!title || !category || !targetDate) {
      return res.status(400).json({
        message: "Please provide title, category and target date",
      });
    }

    const goal = await Goal.create({
      user: req.user.id,
      title,
      description,
      category,
      targetDate,
    });

    res.status(201).json({
      message: "Goal created successfully",
      goal,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get all goals of the logged-in user
const getGoals = async (req, res) => {
  try {
    const goals = await Goal.find({ user: req.user.id }).sort({
      createdAt: -1,
    });

    res.status(200).json(goals);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Update goal progress and status
// Update a learning goal
const updateGoal = async (req, res) => {
  try {
    const { title, description, category, targetDate, progress, status } =
      req.body;

    const goal = await Goal.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!goal) {
      return res.status(404).json({
        message: "Goal not found",
      });
    }

    // Update goal details
    if (title !== undefined) goal.title = title;
    if (description !== undefined) goal.description = description;
    if (category !== undefined) goal.category = category;
    if (targetDate !== undefined) goal.targetDate = targetDate;

    // Update progress
    if (progress !== undefined) {
      if (typeof progress !== "number" || progress < 0 || progress > 100) {
        return res.status(400).json({
          message: "Progress must be between 0 and 100",
        });
      }

      goal.progress = progress;
    }

    // Update status
    if (status !== undefined) {
      if (!["Not Started", "In Progress", "Completed"].includes(status)) {
        return res.status(400).json({
          message: "Invalid goal status",
        });
      }

      goal.status = status;
    }

    const updatedGoal = await goal.save();

    res.status(200).json({
      message: "Goal updated successfully",
      goal: updatedGoal,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Delete a learning goal
const deleteGoal = async (req, res) => {
  try {
    const goal = await Goal.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!goal) {
      return res.status(404).json({
        message: "Goal not found",
      });
    }

    res.status(200).json({
      message: "Goal deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createGoal,
  getGoals,
  updateGoal,
  deleteGoal,
};
