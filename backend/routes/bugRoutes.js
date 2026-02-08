const express = require("express");
const router = express.Router();
const Bug = require("../models/Bug");

console.log("🔥 bugRoutes file loaded");

// FAKE USER ID for testing (replace with actual user logic later)
const DEFAULT_USER_ID = "64f123456789abcdef000001"; // some random ObjectId string

// CREATE BUG
router.post("/", async (req, res) => {
  try {
    // automatically add user if missing
    const bugData = { ...req.body };
    if (!bugData.user) bugData.user = DEFAULT_USER_ID;

    const bug = await Bug.create(bugData);
    res.status(201).json(bug);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET ALL BUGS
router.get("/", async (req, res) => {
  try {
    const bugs = await Bug.find().sort({ createdAt: -1 }); // newest first
    res.json(bugs); // always return array
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE BUG (THIS IS THE KEY PART)
router.put("/:id", async (req, res) => {
  console.log("🔥 PUT /api/bugs/:id HIT", req.params.id);

  try {
    const bug = await Bug.findByIdAndUpdate(
      req.params.id.trim(),
      req.body,
      { new: true }
    );

    if (!bug) {
      return res.status(404).json({ message: "Bug not found" });
    }

    res.json(bug);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// GET SINGLE BUG BY ID
router.get("/:id", async (req, res) => {
  console.log("🔥 GET /api/bugs/:id HIT", req.params.id);

  try {
    const bug = await Bug.findById(req.params.id.trim());
    if (!bug) {
      return res.status(404).json({ message: "Bug not found" });
    }
    res.json(bug);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// DELETE bug by ID
router.delete("/:id", async (req, res) => {
  console.log("🔥 DELETE /api/bugs/:id HIT", req.params.id);

  try {
    const bug = await Bug.findByIdAndDelete(req.params.id.trim());
    if (!bug) {
      return res.status(404).json({ message: "Bug not found" });
    }
    res.json({ message: "Bug deleted successfully", bug });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
