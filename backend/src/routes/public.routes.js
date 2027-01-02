const express = require("express");
const db = require("../db/database");
const { createNotification } = require("../utils/activityLogger");
const {
  error,
  departmentExists,
  validDepartmentId,
} = require("../utils/helpers");
const { createLimiter, tooMany } = require("../utils/rateLimit");

const router = express.Router();

// Generous, since a whole campus can share one address.
const submissions = createLimiter({ limit: 20, windowMs: 60 * 60 * 1000 });

// Get public events
router.get("/events", (req, res) => {
  const events = db
    .prepare(
      `
      SELECT
        e.id,
        e.title,
        e.description,
        e.category,
        e.event_date,
        e.location,
        e.capacity,
        e.status,
        e.department_id,
        d.name AS department_name
      FROM events e
      LEFT JOIN departments d ON d.id = e.department_id
      WHERE e.status != 'cancelled'
      ORDER BY e.event_date ASC
    `,
    )
    .all();

  res.json(events);
});

// Get a public event
router.get("/events/:id", (req, res) => {
  if (!validDepartmentId(req.params.id)) {
    return error(res, "Invalid event ID.");
  }

  const event = db
    .prepare(
      `
      SELECT
        e.id,
        e.title,
        e.description,
        e.category,
        e.event_date,
        e.location,
        e.capacity,
        e.status,
        e.department_id,
        d.name AS department_name
      FROM events e
      LEFT JOIN departments d ON d.id = e.department_id
      WHERE e.id = ? AND e.status != 'cancelled'
    `,
    )
    .get(req.params.id);

  if (!event) {
    return error(res, "Event not found.", 404);
  }

  res.json(event);
});

// Get public departments
router.get("/departments", (req, res) => {
  const departments = db
    .prepare("SELECT id, name, description FROM departments ORDER BY name")
    .all();

  res.json(departments);
});

// Get public statistics that can't be derived from the other public routes
router.get("/stats", (req, res) => {
  const { count } = db
    .prepare("SELECT COUNT(*) AS count FROM members WHERE status = 'active'")
    .get();

  res.json({ activeMembers: count });
});

// Submit an application
router.post("/applications", (req, res) => {
  const { full_name, email, phone, department_id, answers } = req.body ?? {};

  if (
    typeof full_name !== "string" ||
    !full_name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    !validDepartmentId(department_id)
  ) {
    return error(res, "Name, valid email and department are required.");
  }

  if (phone !== undefined && phone !== null && typeof phone !== "string") {
    return error(res, "Invalid phone number.");
  }

  if (
    answers !== undefined &&
    answers !== null &&
    typeof answers !== "object"
  ) {
    return error(res, "Invalid application answers.");
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return error(res, "Please provide a valid email address.");
  }

  if (!departmentExists(department_id)) {
    return error(res, "Department not found.", 404);
  }

  const pending = db
    .prepare(
      "SELECT id FROM applications WHERE email = ? AND status = 'pending'",
    )
    .get(normalizedEmail);

  if (pending) {
    return error(
      res,
      "An application with this email is already pending.",
      409,
    );
  }

  const wait = submissions.retryAfter(req.ip);
  if (wait) return tooMany(res, wait, "applications from this network");
  submissions.hit(req.ip);

  const id = db.transaction(() => {
    const result = db
      .prepare(
        `
        INSERT INTO applications
          (full_name, email, phone, department_id, answers)
        VALUES (?, ?, ?, ?, ?)
      `,
      )
      .run(
        full_name.trim(),
        normalizedEmail,
        phone?.trim() || null,
        Number(department_id),
        answers ? JSON.stringify(answers) : null,
      );

    createNotification({
      title: "New membership application",
      message: `${full_name.trim()} submitted an application.`,
      type: "application",
      departmentId: Number(department_id),
    });

    return result.lastInsertRowid;
  })();

  res.status(201).json({
    message: "Application submitted successfully.",
    id,
  });
});

module.exports = router;
