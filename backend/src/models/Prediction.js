const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema({
  location: {
    type: String,
    required: true,
  },
  vehicleCount: {
    type: Number,
    required: true,
  },
  weather: {
    type: String,
    required: true,
  },
  hour: {
    type: Number,
    required: true,
  },
  predictedCongestion: {
    type: Number,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Prediction", predictionSchema);