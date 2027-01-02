const express = require("express");
const db = require("../db/database");
const { allowRoles } = require("../middleware/auth");
const { LEADER, HR, MANAGER, currentUser } = require("../utils/helpers");

const router = express.Router();

// Get activity logs
router.get("/", allowRoles(LEADER, HR, MANAGER), (req, res) => {
  const user = currentUser(req);
  const isManager = user.role === MANAGER;

  if (isManager && !user.departmentId) {
    return res.status(403).json({
      message: "Your account is not assigned to a department.",
    });
  }

  const logs = db
    .prepare(
      `
    SELECT
      id,
      actor_name AS actorName,
      actor_role AS actorRole,
      action,
      target,
      description,
      department_id AS departmentId,
      department_name AS departmentName,
      strftime('%Y-%m-%dT%H:%M:%SZ', created_at) AS createdAt
    FROM activity_logs
    ${isManager ? "WHERE department_id = ?" : ""}
    ORDER BY created_at DESC, id DESC
  `,
    )
    .all(...(isManager ? [user.departmentId] : []));

  res.json(logs);
});

module.exports = router;
