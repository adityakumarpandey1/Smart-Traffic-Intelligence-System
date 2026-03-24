const Route = require("../models/Route");

// @desc    Get all routes
// @route   GET /api/route
// @access  Public
const getRoutes = async (req, res) => {
  try {
    const routes = await Route.find();
    res.status(200).json(routes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new route
// @route   POST /api/route
// @access  Public
const createRoute = async (req, res) => {
  try {
    const { source, destination, distance, trafficLevel, estimatedTime } = req.body;

    if (!source || !destination || !distance || !trafficLevel || !estimatedTime) {
      return res.status(400).json({ message: "Please provide all fields" });
    }

    const route = await Route.create({
      source,
      destination,
      distance,
      trafficLevel,
      estimatedTime,
    });

    res.status(201).json(route);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update route
// @route   PUT /api/route/:id
// @access  Public
const updateRoute = async (req, res) => {
  try {
    const route = await Route.findById(req.params.id);

    if (!route) {
      return res.status(404).json({ message: "Route not found" });
    }

    const updatedRoute = await Route.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    res.status(200).json(updatedRoute);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete route
// @route   DELETE /api/route/:id
// @access  Public
const deleteRoute = async (req, res) => {
  try {
    const route = await Route.findById(req.params.id);

    if (!route) {
      return res.status(404).json({ message: "Route not found" });
    }

    await route.deleteOne();

    res.status(200).json({ message: "Route deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get best route by source and destination
// @route   POST /api/route/find
// @access  Public
const findBestRoute = async (req, res) => {
  try {
    const { source, destination } = req.body;

    if (!source || !destination) {
      return res.status(400).json({ message: "Source and destination are required" });
    }

    const routes = await Route.find({ source, destination }).sort({ trafficLevel: 1, estimatedTime: 1 });

    if (routes.length === 0) {
      return res.status(404).json({ message: "No routes found" });
    }

    res.status(200).json({
      bestRoute: routes[0],
      alternatives: routes.slice(1),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getRoutes,
  createRoute,
  updateRoute,
  deleteRoute,
  findBestRoute,
};