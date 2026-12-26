const express = require("express");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "CampusPulse API is running" });
});

app.listen(PORT, () => {
  console.log(`CampusPulse API running at http://localhost:${PORT}`);
});
