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

module.exports = {
  createGoal,
  getGoals,
};
