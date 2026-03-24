const express = require("express");
const axios = require("axios");
const { spawn } = require("child_process");
const path = require("path");

const {
  addTraffic,
  getTrafficHistory,
  predictTraffic,
  getPredictionHistory,
  getAnalytics
} = require("../controllers/trafficController");

const router = express.Router();

// ✅ EXISTING ROUTES
router.post("/add", addTraffic);
router.get("/history", getTrafficHistory);
router.post("/predict", predictTraffic);
router.get("/analytics", getAnalytics);

// 🔥 SMART REAL-TIME + ML TRAFFIC ROUTE
router.post("/", async (req, res) => {
  try {
    const { lat, lon, hour } = req.body;

    if (!lat || !lon) {
      return res.status(400).json({
        success: false,
        message: "lat and lon required",
      });
    }

    const apiKey = process.env.TOMTOM_API_KEY;

    // 🚗 TRAFFIC DATA
    const trafficUrl = `https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json?point=${lat},${lon}&key=${apiKey}`;
    const trafficRes = await axios.get(trafficUrl);
    const flow = trafficRes.data.flowSegmentData;

    // 🌦 WEATHER DATA
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
    const weatherRes = await axios.get(weatherUrl);

    const weatherCode = weatherRes.data.current_weather.weathercode;

    // 🌧 Convert weather → ML input
    const weatherFlag = weatherCode >= 50 ? 1 : 0;

    // ⏰ USE USER TIME (IMPORTANT FIX)
    const selectedHour = hour ?? new Date().getHours();

    // 🚦 SPEED RATIO
    const speedRatio = flow.currentSpeed / flow.freeFlowSpeed;

    // 🔥 CALL ML MODEL
   const py = spawn("python", [
  path.join(__dirname, "../../../ml-service/predict.py"),
  JSON.stringify({
    speed_ratio: speedRatio,
    hour: selectedHour,
    weather: weatherFlag,
  }),
]);

    let result = "";

    py.stdout.on("data", (data) => {
      result += data.toString();
    });

    py.stderr.on("data", (err) => {
      console.error("PYTHON ERROR:", err.toString());
    });

    py.on("close", () => {
      try {
        const parsed = JSON.parse(result);

        res.json({
          success: true,
          data: {
            congestionLevel: parsed.prediction,
            currentSpeed: flow.currentSpeed,
            freeFlowSpeed: flow.freeFlowSpeed,
            weatherCode,
            hour: selectedHour, // ✅ FIXED
          },
        });
      } catch (e) {
        console.error("ML Parse Error:", result);

        res.status(500).json({
          success: false,
          message: "ML prediction failed",
        });
      }
    });

  } catch (error) {
    console.error("Traffic API Error:", error?.response?.data || error.message);

    res.status(500).json({
      success: false,
      message: "Traffic fetch failed",
    });
  }
});

module.exports = router;