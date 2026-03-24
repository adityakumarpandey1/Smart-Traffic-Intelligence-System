const Simulation = require("../models/Simulation");
const Route = require("../models/Route");

// @desc    Get all simulations
// @route   GET /api/simulation
// @access  Public
const getSimulations = async (req, res) => {
  try {
    const simulations = await Simulation.find().populate("routeId");
    res.status(200).json(simulations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a traffic simulation
// @route   POST /api/simulation
// @access  Public
const createSimulation = async (req, res) => {
  try {
    const { routeId, vehicleCount, avgSpeed, signalDelay, accidentReported } = req.body;

    if (!routeId || vehicleCount == null || avgSpeed == null || signalDelay == null) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    const route = await Route.findById(routeId);
    if (!route) {
      return res.status(404).json({ message: "Route not found" });
    }

    let congestionLevel = "Low";
    if (vehicleCount > 80 || avgSpeed < 25) congestionLevel = "Medium";
    if (vehicleCount > 150 || avgSpeed < 15 || accidentReported) congestionLevel = "High";

    let estimatedTime = route.estimatedTime + signalDelay;
    if (congestionLevel === "Medium") estimatedTime += 10;
    if (congestionLevel === "High") estimatedTime += 20;

    const simulation = await Simulation.create({
      routeId,
      vehicleCount,
      avgSpeed,
      signalDelay,
      accidentReported: accidentReported || false,
      congestionLevel,
      estimatedTime,
    });

    res.status(201).json(simulation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get one simulation by ID
// @route   GET /api/simulation/:id
// @access  Public
const getSimulationById = async (req, res) => {
  try {
    const simulation = await Simulation.findById(req.params.id).populate("routeId");

    if (!simulation) {
      return res.status(404).json({ message: "Simulation not found" });
    }

    res.status(200).json(simulation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete simulation
// @route   DELETE /api/simulation/:id
// @access  Public
const deleteSimulation = async (req, res) => {
  try {
    const simulation = await Simulation.findById(req.params.id);

    if (!simulation) {
      return res.status(404).json({ message: "Simulation not found" });
    }

    await simulation.deleteOne();

    res.status(200).json({ message: "Simulation deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getSimulations,
  createSimulation,
  getSimulationById,
  deleteSimulation,
};