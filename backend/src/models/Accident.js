const mongoose = require("mongoose");

const accidentSchema = new mongoose.Schema(
  {
    location: {
      type: String,
      required: true,
    },
    severity: {
      type: String,
      required: true,
      enum: ["Low", "Medium", "High"],
    },
    description: {
      type: String,
    },
    status: {
      type: String,
      default: "Reported",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Accident", accidentSchema);