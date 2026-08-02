const bodyparser = require("body-parser");
const express = require("express");
const app = express();
const cors = require("cors");
const { connect } = require("./db");
const router = require("./Routes/index");
const cron = require("node-cron"); // Required for scheduling tasks
const User = require("./Model/User"); // Required to access the User database
const port = 5000;

// Middleware
app.use(cors());
app.use(bodyparser.json({ limit: "50mb" }));
app.use(bodyparser.urlencoded({ extended: true, limit: "50mb" }));
app.use(express.json());

// Base Route
app.get("/", (req, res) => {
  res.send("hello this is internshala backend");
});

// API Routes
app.use("/api", router);

// Connect to Database
connect();

// ==========================================
// CRON JOB: Monthly Limit Reset
// ==========================================
// Runs at 00:00 (midnight) on the 1st day of every month
cron.schedule("0 0 1 * *", async () => {
  try {
    const result = await User.updateMany({}, { $set: { applicationsThisMonth: 0 } });
    console.log(`Monthly application limits reset successfully. Modified ${result.modifiedCount} users.`);
  } catch (error) {
    console.error("Failed to reset application limits:", error);
  }
});

// CORS Headers
app.use((req, res, next) => {
  req.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Origin", "*");
  next();
});

// Start Server
app.listen(port, () => {
  console.log(`Server is running on the port ${port}`);
});