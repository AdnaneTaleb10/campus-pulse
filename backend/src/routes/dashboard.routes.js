const express = require("express");
const db = require("../db/database");
const { currentUser, LEADER, HR, MANAGER } = require("../utils/helpers");

const router = express.Router();

// Get dashboard statistics
router.get("/", (req, res) => {
  const user = currentUser(req);
  const manager = user.role === MANAGER;

  if (manager && !user.departmentId) {
    return res.status(403).json({
      message: "Your account is not assigned to a department.",
    });
  }

  const departmentFilter = manager ? " WHERE department_id = ?" : "";
  const params = manager ? [user.departmentId] : [];

  const memberCount = db
    .prepare(`SELECT COUNT(*) AS count FROM members${departmentFilter}`)
    .get(...params).count;

  const eventCount = db
    .prepare(`SELECT COUNT(*) AS count FROM events${departmentFilter}`)
    .get(...params).count;

  const applicationCount =
    user.role === LEADER || user.role === HR
      ? db
          .prepare(
            `
            SELECT COUNT(*) AS count
            FROM applications
            WHERE status = 'pending'
          `,
          )
          .get().count
      : 0;

  const departmentCount =
    user.role === LEADER || user.role === HR
      ? db.prepare("SELECT COUNT(*) AS count FROM departments").get().count
      : 1;

  res.json({
    members: memberCount,
    events: eventCount,
    pendingApplications: applicationCount,
    departments: departmentCount,
  });
});

module.exports = router;
