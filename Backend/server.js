const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');
const userRoutes = require("./routes/userRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/users", userRoutes);
app.use("/api/goals", require("./routes/goalRoutes"));
app.use("/api/tasks", require("./routes/taskRoutes"));
app.use("/api/resources", require("./routes/resourceRoutes"));
app.use("/api/projects", require("./routes/projectRoutes"));
app.use("/api/analytics", require("./routes/analyticsRoutes"));

app.get('/', (req, res) => {
    res.send('SkillTrack API is running!');
});

const startServer = async () => {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();