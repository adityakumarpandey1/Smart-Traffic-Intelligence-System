const axios = require("axios");
const logger = require("../utils/logger");

exports.getPrediction = async (data) => {
  try {
    logger.info("Sending to ML", data);

    const response = await axios.post(
      `${process.env.ML_SERVICE_URL}/predict`,
      data,
      {
        headers: { "Content-Type": "application/json" },
        timeout: 5000,
      }
    );

    logger.info("ML Response", response.data);

    return response.data;
  } catch (error) {
    if (error.response) {
      logger.error("ML RESPONSE ERROR", error.response.data);
    } else {
      logger.error("ML ERROR", error.message);
    }

    throw new Error("ML Service Failed");
  }
};