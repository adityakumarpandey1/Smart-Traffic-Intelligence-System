require("dotenv").config(); // 🔥 FIRST LINE

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const logger = require("./src/utils/logger");
const connectDB = require("./src/config/db");
const errorMiddleware = require("./src/middleware/errorMiddleware");

// Routes
const trafficRoutes = require("./src/routes/trafficRoutes");
const accidentRoutes = require("./src/routes/accidentRoutes");
const simulationRoutes = require("./src/routes/simulationRoutes");
const routeRoutes = require("./src/routes/routeRoutes");
const authRoutes = require("./src/routes/authRoutes");

connectDB();

const app = express();

// Security
app.use(helmet());
app.use(cors());

// Rate limit
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
}));

// Logging
app.use(morgan("dev"));

// Body parser
app.use(express.json({ limit: "10kb" }));

// Routes
app.use("/api/traffic", trafficRoutes);
app.use("/api/accidents", accidentRoutes);
app.use("/api/simulation", simulationRoutes);
app.use("/api/routes", routeRoutes);
app.use("/api/auth", authRoutes);

// Health
app.get("/", (req, res) => {
  res.send("API Running...");
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Error middleware
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});