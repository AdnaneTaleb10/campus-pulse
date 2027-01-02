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

const router = express.Router();

// Get departments
router.get("/", (req, res) => {
  if (isManager(req)) {
    const department = db
      .prepare("SELECT * FROM departments WHERE id = ?")
      .get(currentUser(req).departmentId);

    return res.json(department ? [department] : []);
  }

  const departments = db
    .prepare("SELECT * FROM departments ORDER BY name")
    .all();

  res.json(departments);
});

// Create department
router.post("/", allowRoles(LEADER, HR), (req, res) => {
  const { name, description } = req.body ?? {};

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

      return id;
    })();

    res
      .status(201)
      .json(
        db.prepare("SELECT * FROM departments WHERE id = ?").get(departmentId),
      );
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return error(res, "Department already exists.", 409);
    }

    throw err;
  }
});

// Update department
router.put("/:id", allowRoles(LEADER, HR), (req, res) => {
  const { name, description } = req.body ?? {};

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
      }

      return result.changes > 0;
    })();

    if (!updated) {
      return error(res, "Department not found.", 404);
    }

    res.json(
      db.prepare("SELECT * FROM departments WHERE id = ?").get(req.params.id),
    );
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return error(res, "Department already exists.", 409);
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

  db.transaction(() => {
    db.prepare("DELETE FROM departments WHERE id = ?").run(req.params.id);

    logActivity(req, {
      action: "Deleted",
      target: `Department #${department.id}`,
      description: `Deleted the department ${department.name}.`,
      departmentId: null,
    });
  })();

  res.json({ message: "Department deleted." });
});

module.exports = router;
