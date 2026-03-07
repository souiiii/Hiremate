const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(cors());

// ── Models (register before routes) ──────────────────────────────
require("./models/User");
require("./models/Company");
require("./models/Offer");
require("./models/Role");
require("./models/Round");
require("./models/Application");
require("./models/RoundOutcome");

// ── Routes ───────────────────────────────────────────────────────
app.use("/api/auth", require("./routes/auth"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/companies", require("./routes/companies"));
app.use("/api/offers", require("./routes/offers"));
app.use("/api/roles", require("./routes/roles"));
app.use("/api/rounds", require("./routes/rounds"));
app.use("/api/applications", require("./routes/applications"));
app.use("/api/results", require("./routes/results"));

// ── Health check ─────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Placement System API is running" });
});

// ── 404 fallback ─────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// ── Global error handler ─────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Internal server error" });
});

const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/placement_system";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });
