const mongoose = require("mongoose");
const Resource = require("../models/Resource");

const resourceTypes = ["Article", "Video", "Course", "Documentation", "Other"];

const resourceStatuses = ["To Learn", "Learning", "Completed"];

const isValidWebUrl = (value) => {
  try {
    const parsedUrl = new URL(value);

    return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:";
  } catch {
    return false;
  }
};

// Create Resource
const createResource = async (req, res) => {
  try {
    const { title, description, url, category, type, notes } = req.body;

    if (!title?.trim() || !url?.trim()) {
      return res.status(400).json({
        message: "Title and URL are required.",
      });
    }

    if (!isValidWebUrl(url.trim())) {
      return res.status(400).json({
        message: "Please provide a valid HTTP or HTTPS URL.",
      });
    }

    if (type && !resourceTypes.includes(type)) {
      return res.status(400).json({
        message: "Invalid resource type.",
      });
    }

    const resource = await Resource.create({
      user: req.user.id,
      title,
      description,
      url,
      category,
      type,
      notes,
    });

    res.status(201).json({
      message: "Resource added successfully!",
      resource,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get All Resources
const getResources = async (req, res) => {
  try {
    const resources = await Resource.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json(resources);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Update Resource
const updateResource = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid resource ID.",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "url",
      "category",
      "type",
      "status",
      "notes",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.title !== undefined && !updates.title.trim()) {
      return res.status(400).json({
        message: "Resource title cannot be empty.",
      });
    }

    if (updates.url !== undefined && !isValidWebUrl(updates.url.trim())) {
      return res.status(400).json({
        message: "Please provide a valid HTTP or HTTPS URL.",
      });
    }

    if (updates.type && !resourceTypes.includes(updates.type)) {
      return res.status(400).json({
        message: "Invalid resource type.",
      });
    }

    if (updates.status && !resourceStatuses.includes(updates.status)) {
      return res.status(400).json({
        message: "Invalid resource status.",
      });
    }

    const resource = await Resource.findOneAndUpdate(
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

    if (!resource) {
      return res.status(404).json({
        message: "Resource not found.",
      });
    }

    res.status(200).json({
      message: "Resource updated successfully!",
      resource,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Delete Resource
const deleteResource = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid resource ID.",
      });
    }

    const resource = await Resource.findOneAndDelete({
      _id: id,
      user: req.user.id,
    });

    if (!resource) {
      return res.status(404).json({
        message: "Resource not found.",
      });
    }

    res.status(200).json({
      message: "Resource deleted successfully!",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createResource,
  getResources,
  updateResource,
  deleteResource,
};
