const express = require("express");
const router = express.Router();

const {
  createResource,
  getResources,
  updateResource,
  deleteResource,
} = require("../controllers/resourceController");

const protect = require("../middleware/authMiddleware");

router.post("/", protect, createResource);
router.get("/", protect, getResources);
router.put("/:id", protect, updateResource);
router.delete("/:id", protect, deleteResource);

module.exports = router;
