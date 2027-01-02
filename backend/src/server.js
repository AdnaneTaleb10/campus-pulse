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

const { requireAuth } = require("./middleware/auth");

const app = express();

// Middleware
app.use(express.json());

app.use(
  session({
    name: "campuspulse.sid",
    secret: process.env.SESSION_SECRET || "development-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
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

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
