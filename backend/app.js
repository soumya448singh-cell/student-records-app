// app.js
// Builds the Express application (kept separate from server.js so it can be tested).
const path = require("path");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const mongoose = require("mongoose");
const studentRoutes = require("./routes/students");

const app = express();

// Security headers (Content-Security-Policy blocks inline scripts and other origins).
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
        imgSrc: ["'self'", "data:"],
        connectSrc: ["'self'"],
        upgradeInsecureRequests: null // allow plain http://localhost during development
      }
    }
  })
);

// Only allow other websites to call the API if they are listed in CORS_ORIGIN.
const allowedOrigins = (process.env.CORS_ORIGIN || "").split(",").map((s) => s.trim()).filter(Boolean);
app.use(cors({ origin: allowedOrigins.length ? allowedOrigins : false }));

app.use(express.json({ limit: "10kb" })); // reject very large request bodies

// Basic protection against too many requests from one IP.
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));

// Health check – useful for testing that the backend and database are connected.
app.get("/api/health", (req, res) => {
  const states = ["disconnected", "connected", "connecting", "disconnecting"];
  res.json({ success: true, server: "running", database: states[mongoose.connection.readyState] || "unknown" });
});

app.use("/api/students", studentRoutes);

// Unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({ success: false, message: "API endpoint not found." });
});

// Serve the frontend (HTML/CSS/JS) from the ../frontend folder.
app.use(express.static(path.join(__dirname, "..", "frontend")));

// Central error handler – sends clean messages and never leaks internal details.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Request body is not valid JSON." });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ success: false, message: "Request body is too large." });
  }
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: "A student with this email already exists.", errors: { email: "This email is already registered." } });
  }
  if (err.name === "ValidationError") {
    const errors = {};
    Object.values(err.errors).forEach((e) => (errors[e.path] = e.message));
    return res.status(400).json({ success: false, message: "Validation failed.", errors });
  }
  console.error("Unexpected error:", err.message);
  res.status(500).json({ success: false, message: "Something went wrong on the server. Please try again." });
});

module.exports = app;
