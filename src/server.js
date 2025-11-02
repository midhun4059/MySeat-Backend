const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Routes
const authRoutes = require("./routes/authRoutes");
app.use("/auth", authRoutes);

const eventRoutes = require("./routes/eventRoutes");
app.use("/events", eventRoutes);

const bookingRoutes = require("./routes/bookingRoutes");
app.use("/bookings", bookingRoutes);


// Test route
app.get("/api/health", (req, res) => {
  res.json({ message: "Backend is running 🚀" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
