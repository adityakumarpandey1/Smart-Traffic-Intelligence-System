const express = require("express");
const cors = require("cors");

const trafficRoutes = require("./routes/trafficRoutes");
const accidentRoutes = require("./routes/accidentRoutes");
const simulationRoutes = require("./routes/simulationRoutes");
const routeRoutes = require("./routes/routeRoutes");
const authRoutes = require("./routes/authRoutes");

const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/traffic", trafficRoutes);
app.use("/api/accident", accidentRoutes);
app.use("/api/simulation", simulationRoutes);
app.use("/api/route", routeRoutes);
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("API is running");
});

// Global Error Handler
app.use(errorMiddleware);

module.exports = app;