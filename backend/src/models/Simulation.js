const mongoose = require("mongoose");

const simulationSchema = new mongoose.Schema(
  {
    routeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Route",
      required: true,
    },
    vehicleCount: {
      type: Number,
      required: true,
    },
    avgSpeed: {
      type: Number,
      required: true,
    },
    signalDelay: {
      type: Number,
      required: true,
    },
    accidentReported: {
      type: Boolean,
      default: false,
    },
    congestionLevel: {
      type: String,
      enum: ["Low", "Medium", "High"],
      required: true,
    },
    estimatedTime: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Simulation", simulationSchema);