const express = require("express");
const db = require("../db/database");
const { allowRoles } = require("../middleware/auth");
const {
  LEADER,
  HR,
  MANAGER,
  currentUser,
  isManager,
  departmentScope,
  error,
} = require("../utils/helpers");

const router = express.Router();

router.use(allowRoles(LEADER, HR, MANAGER), (req, res, next) => {
  if (isManager(req) && !currentUser(req).departmentId) {
    return error(res, "Your account is not assigned to a department.", 403);
  }

  next();
});

// Get notifications visible to the current user
router.get("/", (req, res) => {
  const scope = departmentScope(req, "n.department_id");

  const notifications = db
    .prepare(
      `
      SELECT
        n.id,
        n.title,
        n.message,
        n.type,
        n.department_id AS departmentId,
        strftime('%Y-%m-%dT%H:%M:%SZ', n.created_at) AS createdAt,
        r.user_id IS NOT NULL AS read
      FROM notifications n
      LEFT JOIN notification_reads r
        ON r.notification_id = n.id AND r.user_id = ?
      ${scope.sql}
      ORDER BY n.created_at DESC, n.id DESC
    `,
    )
    .all(currentUser(req).id, ...scope.params);

  res.json(
    notifications.map((notification) => ({
      ...notification,
      read: Boolean(notification.read),
    })),
  );
});

// Mark all visible notifications as read
router.patch("/read-all", (req, res) => {
  const scope = departmentScope(req);

  // SQLite needs a WHERE clause to parse ON CONFLICT after a SELECT.
  db.prepare(
    `
    INSERT INTO notification_reads (notification_id, user_id)
    SELECT id, ? FROM notifications
    ${scope.sql || "WHERE true"}
    ON CONFLICT DO NOTHING
  `,
  ).run(currentUser(req).id, ...scope.params);

  res.json({ message: "All notifications marked as read." });
});

// Mark one notification as read
router.patch("/:id/read", (req, res) => {
  const notification = db
    .prepare("SELECT id, department_id FROM notifications WHERE id = ?")
    .get(req.params.id);

  // Hidden notifications are reported as missing so their existence isn't leaked.
  if (
    !notification ||
    (isManager(req) &&
      notification.department_id !== currentUser(req).departmentId)
  ) {
    return error(res, "Notification not found.", 404);
  }

  db.prepare(
    `
    INSERT INTO notification_reads (notification_id, user_id)
    VALUES (?, ?)
    ON CONFLICT DO NOTHING
  `,
  ).run(notification.id, currentUser(req).id);

  res.json({ message: "Notification marked as read." });
});

module.exports = router;
