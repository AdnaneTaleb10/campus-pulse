const express = require("express");
const db = require("../db/database");
const { allowRoles } = require("../middleware/auth");
const { logActivity } = require("../utils/activityLogger");

const {
  LEADER,
  HR,
  currentUser,
  isManager,
  error,
} = require("../utils/helpers");
const { assignManager, ManagerError } = require("../utils/managers");
const { offerUndo, restoreRow } = require("../utils/undo");

const router = express.Router();

const DEPARTMENT_SELECT = `
  SELECT
    d.*,
    m.id AS manager_member_id,
    m.full_name AS manager_name
  FROM departments d
  LEFT JOIN users u
    ON u.department_id = d.id
    AND u.is_active = 1
    AND u.role_id = (SELECT id FROM roles WHERE name = 'Department Manager')
  LEFT JOIN members m ON m.id = u.member_id
`;

function getDepartment(id) {
  return db.prepare(`${DEPARTMENT_SELECT} WHERE d.id = ?`).get(id);
}

// Get departments
router.get("/", (req, res) => {
  if (isManager(req)) {
    const department = getDepartment(currentUser(req).departmentId);

    return res.json(department ? [department] : []);
  }

  res.json(db.prepare(`${DEPARTMENT_SELECT} ORDER BY d.name`).all());
});

// Create department
router.post("/", allowRoles(LEADER, HR), (req, res) => {
  const { name, description, manager_member_id, manager_password } =
    req.body ?? {};

  if (typeof name !== "string" || !name.trim()) {
    return error(res, "Department name is required.");
  }

  try {
    const departmentId = db.transaction(() => {
      const result = db
        .prepare("INSERT INTO departments (name, description) VALUES (?, ?)")
        .run(name.trim(), description || null);

      const id = Number(result.lastInsertRowid);

      logActivity(req, {
        action: "Created",
        target: `Department #${id}`,
        description: `Created the department ${name.trim()}.`,
        departmentId: id,
      });

      if (manager_member_id) {
        assignManager(req, id, manager_member_id, manager_password);
      }

      return id;
    })();

    res.status(201).json(getDepartment(departmentId));
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return error(res, "Department already exists.", 409);
    }

    if (err instanceof ManagerError) {
      return error(res, err.message, err.status);
    }

    throw err;
  }
});

// Update department
router.put("/:id", allowRoles(LEADER, HR), (req, res) => {
  const { name, description, manager_member_id, manager_password } =
    req.body ?? {};

  if (typeof name !== "string" || !name.trim()) {
    return error(res, "Department name is required.");
  }

  try {
    const updated = db.transaction(() => {
      const result = db
        .prepare(
          `
          UPDATE departments
          SET name = ?, description = ?
          WHERE id = ?
        `,
        )
        .run(name.trim(), description || null, req.params.id);

      if (result.changes) {
        logActivity(req, {
          action: "Updated",
          target: `Department #${req.params.id}`,
          description: `Updated the department ${name.trim()}.`,
          departmentId: Number(req.params.id),
        });

        if (manager_member_id) {
          assignManager(
            req,
            Number(req.params.id),
            manager_member_id,
            manager_password,
          );
        }
      }

      return result.changes > 0;
    })();

    if (!updated) {
      return error(res, "Department not found.", 404);
    }

    res.json(getDepartment(req.params.id));
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return error(res, "Department already exists.", 409);
    }

    if (err instanceof ManagerError) {
      return error(res, err.message, err.status);
    }

    throw err;
  }
});

// Assign or replace the department manager
router.put("/:id/manager", allowRoles(LEADER, HR), (req, res) => {
  const { member_id, password } = req.body ?? {};

  if (!member_id) {
    return error(res, "Select a member.");
  }

  try {
    assignManager(req, Number(req.params.id), member_id, password);
    res.json(getDepartment(req.params.id));
  } catch (err) {
    if (err instanceof ManagerError) {
      return error(res, err.message, err.status);
    }

    throw err;
  }
});

// Delete department
router.delete("/:id", allowRoles(LEADER, HR), (req, res) => {
  const department = db
    .prepare("SELECT * FROM departments WHERE id = ?")
    .get(req.params.id);

  if (!department) {
    return error(res, "Department not found.", 404);
  }

  const members = db
    .prepare("SELECT id FROM members WHERE department_id = ?")
    .get(req.params.id);

  const managers = db
    .prepare(
      `
      SELECT u.id
      FROM users u
      JOIN roles r ON r.id = u.role_id
      WHERE u.department_id = ?
        AND r.name = ?
    `,
    )
    .get(req.params.id, "Department Manager");

  if (members || managers) {
    return error(
      res,
      "Cannot delete a department that has members or a manager.",
      409,
    );
  }

  const inUse = db
    .prepare(
      `
      SELECT 1 FROM events WHERE department_id = @id
      UNION ALL
      SELECT 1 FROM applications WHERE department_id = @id
    `,
    )
    .get({ id: department.id });

  if (inUse) {
    return error(
      res,
      "Cannot delete a department that has events or applications.",
      409,
    );
  }

  // Deleting clears the department on its history, so remember what to relink.
  const history = ["activity_logs", "notifications"].map((table) => ({
    table,
    ids: db
      .prepare(`SELECT id FROM ${table} WHERE department_id = ?`)
      .pluck()
      .all(department.id),
  }));

  db.transaction(() => {
    db.prepare("DELETE FROM departments WHERE id = ?").run(req.params.id);

    logActivity(req, {
      action: "Deleted",
      target: `Department #${department.id}`,
      description: `Deleted the department ${department.name}.`,
      departmentId: null,
    });
  })();

  const undo = offerUndo(req, {
    roles: [LEADER, HR],
    reverse: (undoReq) => {
      restoreRow("departments", department);

      for (const { table, ids } of history) {
        const relink = db.prepare(
          `UPDATE ${table} SET department_id = ? WHERE id = ?`,
        );
        ids.forEach((id) => relink.run(department.id, id));
      }

      logActivity(undoReq, {
        action: "Restored",
        target: `Department #${department.id}`,
        description: `Restored the deleted department ${department.name}.`,
        departmentId: department.id,
      });

      return `${department.name} was restored.`;
    },
  });

  res.json({ message: "Department deleted.", undo });
});

module.exports = router;
