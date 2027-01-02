require("dotenv").config();

const express = require("express");
const session = require("express-session");

const authRoutes = require("./routes/auth.routes");
const publicRoutes = require("./routes/public.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const departmentRoutes = require("./routes/departments.routes");
const memberRoutes = require("./routes/members.routes");
const eventRoutes = require("./routes/events.routes");
const applicationRoutes = require("./routes/applications.routes");
const activityLogsRoutes = require("./routes/activity-logs.routes");
const notificationRoutes = require("./routes/notifications.routes");

const undoRoutes = require("./routes/undo.routes");

const { requireAuth } = require("./middleware/auth");
const {
  SqliteSessionStore,
  SESSION_MAX_AGE,
} = require("./utils/sessionStore");

const app = express();
const isProduction = process.env.NODE_ENV === "production";

// Sessions now outlive restarts, so a guessable secret is not acceptable live.
if (isProduction && !process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET must be set in production.");
}

// Number of reverse proxies in front of the app. Needed for the secure cookie
// and per-client rate limits behind one; trusting more lets clients fake their IP.
app.set("trust proxy", Number(process.env.TRUST_PROXY) || 0);

// Middleware
app.use(express.json());

app.use(
  session({
    name: "campuspulse.sid",
    secret: process.env.SESSION_SECRET || "development-secret",
    resave: false,
    saveUninitialized: false,
    store: new SqliteSessionStore(),
    // Each request restarts the 7 days, so only idle sessions expire.
    rolling: true,
    cookie: {
      maxAge: SESSION_MAX_AGE,
      httpOnly: true,
      sameSite: "lax",
      secure: isProduction,
    },
  }),
);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ message: "API is running." });
});

// Authentication
app.use("/api/auth", authRoutes);

// Public routes
app.use("/api", publicRoutes);

// Protected admin routes
app.use("/api/admin", requireAuth);
app.use("/api/admin/activity-logs", activityLogsRoutes);
app.use("/api/admin/dashboard", dashboardRoutes);
app.use("/api/admin/departments", departmentRoutes);
app.use("/api/admin/members", memberRoutes);
app.use("/api/admin/events", eventRoutes);
app.use("/api/admin/applications", applicationRoutes);
app.use("/api/admin/notifications", notificationRoutes);
app.use("/api/admin/undo", undoRoutes);

// The default handler would log the raw body, which may hold a password.
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid request body." });
  }

  next(err);
});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
