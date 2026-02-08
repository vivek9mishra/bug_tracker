const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors"); // ✅ ADD THIS
const bugRoutes = require("./routes/bugRoutes");
const authRoutes = require("./routes/auth");

dotenv.config();

const app = express();

// ✅ MIDDLEWARES
app.use(express.json());
app.use(cors()); 
// logger
app.use((req, res, next) => {
  console.log("➡️", req.method, req.url);
  next();
});

// routes
app.use("/api/auth", authRoutes);
app.use("/api/bugs", bugRoutes);
// db connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.log("❌ Mongo error:", err));

app.get("/", (req, res) => {
  res.send("Bug Tracker Server Running!");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on port ${PORT}`)
);
