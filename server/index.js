const express = require("express");
const multer = require("multer");
const axios = require("axios");
const cors = require("cors");
const fs = require("fs");

const app = express();
app.use(cors());

const upload = multer({ dest: "uploads/" });

// Test route
app.get("/", (req, res) => {
  res.send("Backend running");
});

// Main API
app.post("/analyze", upload.single("audio"), async (req, res) => {
  try {
    console.log("🔥 Request received at /analyze");

    // Check file
    if (!req.file) {
      console.log("❌ No file uploaded");
      return res.status(400).json({ error: "No file uploaded" });
    }

    console.log("✅ File received:", req.file.path);

    // Call AI service
    const response = await axios.post("http://127.0.0.1:8000/analyze", {
      filePath: req.file.path,
    });

    console.log("✅ AI Response:", response.data);

    // Send response to frontend
    res.json(response.data);

    // Delete temp file
    fs.unlinkSync(req.file.path);

  } catch (err) {
    console.error("❌ ERROR:", err.message);

    res.status(500).json({
      error: "AI service not reachable or crashed",
    });
  }
});

// Start server
app.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});