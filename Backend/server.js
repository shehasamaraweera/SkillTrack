const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Connect to MongoDB
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Database connection failed:", error);
    res.status(500).json({
      message: "Database connection failed",
    });
  }
});

// API routes
app.use("/api/users", userRoutes);
app.use("/api/goals", require("./routes/goalRoutes"));
app.use("/api/tasks", require("./routes/taskRoutes"));
app.use("/api/resources", require("./routes/resourceRoutes"));
app.use("/api/projects", require("./routes/projectRoutes"));
app.use("/api/analytics", require("./routes/analyticsRoutes"));

app.get("/", (req, res) => {
  res.send("SkillTrack API is running!");
});

// Export Express app for Vercel
module.exports = app;

// Start local server during development
if (require.main === module) {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}
