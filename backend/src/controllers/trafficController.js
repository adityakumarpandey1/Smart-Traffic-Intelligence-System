const logger = require("../utils/logger");
const Traffic = require("../models/Traffic");
const mlService = require("../services/mlService");
const Prediction = require("../models/Prediction");
const trafficApi = require("../services/trafficApiService");

// ➕ Add Traffic
exports.addTraffic = async (req, res, next) => {
  try {
    const { lat, lon } = req.body;

    logger.info("Add traffic request received", req.body);

    if (!lat || !lon) {
      res.status(400);
      throw new Error("Latitude and Longitude are required");
    }

    // 🔥 Fetch real traffic data
    const apiData = await trafficApi.getTrafficData(lat, lon);

    if (!apiData) {
      res.status(500);
      throw new Error("Failed to fetch traffic data");
    }

    // 🔥 Convert speed → vehicle count
    const ratio = apiData.currentSpeed / apiData.freeFlowSpeed;

    let vehicleCount;
    let congestionLevel;

    if (ratio < 0.4) {
      vehicleCount = 80;
      congestionLevel = "High";
    } else if (ratio < 0.7) {
      vehicleCount = 40;
      congestionLevel = "Medium";
    } else {
      vehicleCount = 15;
      congestionLevel = "Low";
    }

    // 💾 Save to DB
    const traffic = await Traffic.create({
      location: { lat, lon },
      vehicleCount,
      congestionLevel,
      currentSpeed: apiData.currentSpeed,
      freeFlowSpeed: apiData.freeFlowSpeed,
    });

    logger.info("Traffic added successfully", traffic);

    res.status(201).json({
      success: true,
      data: traffic,
    });
  } catch (error) {
    logger.error("Error in addTraffic", error.message);
    next(error);
  }
};

// 📜 Get Traffic History
exports.getTrafficHistory = async (req, res, next) => {
  try {
    logger.info("Fetching traffic history");

    const data = await Traffic.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    logger.error("Error in getTrafficHistory", error.message);
    next(error);
  }
};

// 🤖 Predict Traffic
exports.predictTraffic = async (req, res, next) => {
  try {
    const { location, vehicleCount, weather, hour } = req.body;

    logger.info("Prediction request received", req.body);

    // ✅ Validation
    if (!location || vehicleCount === undefined || !weather || hour === undefined) {
      res.status(400);
      throw new Error("All fields are required");
    }

    if (vehicleCount < 0 || hour < 0 || hour > 23) {
      res.status(400);
      throw new Error("Invalid input values");
    }

    const formattedData = {
      location,
      vehicleCount: Number(vehicleCount),
      weather,
      hour: Number(hour),
    };

    logger.debug("Formatted data for ML", formattedData);

    // 🔁 Call ML service
    const prediction = await mlService.getPrediction(formattedData);

    if (!prediction || prediction.predictedCongestion === undefined) {
      res.status(503);
      throw new Error("ML service unavailable");
    }

    logger.info("ML prediction received", prediction);

    // 💾 Save to DB
    const savedPrediction = await Prediction.create({
      ...formattedData,
      predictedCongestion: prediction.predictedCongestion,
    });

    logger.info("Prediction saved to DB", savedPrediction);

    res.json({
      success: true,
      prediction: savedPrediction,
    });
  } catch (error) {
    logger.error("Error in predictTraffic", error.message);
    next(error);
  }
};

// 📊 Analytics
exports.getAnalytics = async (req, res, next) => {
  try {
    const { range = "24h" } = req.query;

    const now = new Date();
    let past = null;

    if (range === "24h") {
      past = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    } else if (range === "7d") {
      past = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    const matchStage = past ? { createdAt: { $gte: past } } : {};

    const analytics = await Prediction.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: "$location",
          totalPredictions: { $sum: 1 },
          avgCongestion: { $avg: "$predictedCongestion" },
          maxCongestion: { $max: "$predictedCongestion" },
        },
      },
      {
        $project: {
          _id: 0,
          location: "$_id",
          totalPredictions: 1,
          avgCongestion: { $round: ["$avgCongestion", 0] },
          maxCongestion: 1,
        },
      },
      { $sort: { avgCongestion: -1 } },
    ]);

    res.json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    next(error);
  }
};