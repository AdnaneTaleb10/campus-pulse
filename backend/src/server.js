require("dotenv").config();

const express = require("express");
const session = require("express-session");
const apiRouter = require("./routes/api");

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET is missing from .env");
}

app.use(express.json({ limit: "1mb" }));

app.use(session({
  name: "campuspulse.sid",
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 1000 * 60 * 60 * 8
  }
}));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "CampusPulse API is running" });
});

app.use("/api", apiRouter);

app.listen(PORT, () => {
  console.log(`CampusPulse API running at http://localhost:${PORT}`);
});
