const Accident = require("../models/Accident");

// Create new accident
exports.addAccident = async (req, res, next) => {
  try {
    const accident = await Accident.create(req.body);

    res.status(201).json({
      success: true,
      message: "Accident added successfully",
      data: accident,
    });
  } catch (error) {
    next(error);
  }
};

// Get all accidents
exports.getAllAccidents = async (req, res, next) => {
  try {
    const accidents = await Accident.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: accidents.length,
      data: accidents,
    });
  } catch (error) {
    next(error);
  }
};

// Get single accident by ID
exports.getAccidentById = async (req, res, next) => {
  try {
    const accident = await Accident.findById(req.params.id);

    if (!accident) {
      return res.status(404).json({
        success: false,
        message: "Accident not found",
      });
    }

    res.status(200).json({
      success: true,
      data: accident,
    });
  } catch (error) {
    next(error);
  }
};

// Update accident
exports.updateAccident = async (req, res, next) => {
  try {
    const accident = await Accident.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!accident) {
      return res.status(404).json({
        success: false,
        message: "Accident not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Accident updated successfully",
      data: accident,
    });
  } catch (error) {
    next(error);
  }
};

// Delete accident
exports.deleteAccident = async (req, res, next) => {
  try {
    const accident = await Accident.findByIdAndDelete(req.params.id);

    if (!accident) {
      return res.status(404).json({
        success: false,
        message: "Accident not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Accident deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};