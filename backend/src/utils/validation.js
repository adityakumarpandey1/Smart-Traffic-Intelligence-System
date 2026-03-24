const Joi = require("joi");

exports.predictSchema = Joi.object({
  location: Joi.string().required(),
  vehicleCount: Joi.number().min(0).required(),
  weather: Joi.string().valid("Rainy", "Sunny", "Cloudy").required(),
  hour: Joi.number().min(0).max(23).required(),
});