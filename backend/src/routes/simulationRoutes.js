const express = require("express");
const router = express.Router();

const {
  getSimulations,
  createSimulation,
  getSimulationById,
  deleteSimulation,
} = require("../controllers/simulationController");

router.get("/", getSimulations);
router.post("/", createSimulation);
router.get("/:id", getSimulationById);
router.delete("/:id", deleteSimulation);

module.exports = router;