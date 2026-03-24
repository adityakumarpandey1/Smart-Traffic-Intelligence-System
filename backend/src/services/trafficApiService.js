const axios = require("axios");

// ✅ THIS LINE GOES HERE
const TOMTOM_API_KEY = process.env.TOMTOM_API_KEY;

exports.getTrafficData = async (lat, lon) => {
  try {
    const url = `https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json?point=${lat},${lon}&key=${TOMTOM_API_KEY}`;

    const response = await axios.get(url);

    const data = response.data.flowSegmentData;

    return {
      currentSpeed: data.currentSpeed,
      freeFlowSpeed: data.freeFlowSpeed,
      confidence: data.confidence,
    };
  } catch (error) {
    console.error("Traffic API Error:", error.message);
    return null;
  }
};