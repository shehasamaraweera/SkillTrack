const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    url: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      default: "Other",
    },

    type: {
      type: String,
      enum: ["Article", "Video", "Course", "Documentation", "Other"],
      default: "Other",
    },

    status: {
      type: String,
      enum: ["To Learn", "Learning", "Completed"],
      default: "To Learn",
    },

    notes: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Resource", resourceSchema);
