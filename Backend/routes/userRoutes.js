const express = require("express");

const protect = require("../middleware/authMiddleware");
const router = express.Router();

const { createUser, getUsers, loginUser, getProfile } = require("../controllers/userController");

router.post("/", createUser);
router.post("/login", loginUser);
router.get("/profile", protect, getProfile);

module.exports = router;
