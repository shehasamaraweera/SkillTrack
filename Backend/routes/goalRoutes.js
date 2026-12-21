const express = require("express");
const router = express.Router();

const { createGoal, getGoals } = require("../controllers/goalController");

const protect = require("../middleware/authMiddleware");

// Create a goal
router.post("/", protect, createGoal);

// Get all goals
router.get("/", protect, getGoals);

module.exports = router;
