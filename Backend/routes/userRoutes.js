const express = require("express");

const router = express.Router();

const { createUser, getUsers } = require("../controllers/userController");

// POST: Create user
router.post("/", createUser);

// GET: Get all users
router.get("/", getUsers);

module.exports = router;
