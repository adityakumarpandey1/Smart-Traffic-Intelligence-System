const mongoose = require("mongoose");

const trafficSchema = new mongoose.Schema({
  location: {
    type: String,
    required: true,
  },
  vehicleCount: {
    type: Number,
    required: true,
  },
  congestionLevel: {
    type: Number,
    required: true,
  },
  weather: {
    type: String,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Traffic", trafficSchema);