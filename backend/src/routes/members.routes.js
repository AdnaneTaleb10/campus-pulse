const express = require("express");
const db = require("../db/database");
const { allowRoles } = require("../middleware/auth");
const { logActivity } = require("../utils/activityLogger");

const {
  LEADER,
  HR,
  MANAGER,
  MEMBER_STATUSES,
  isManager,
  canManageDepartment,
  departmentScope,
  error,
  getMember,
  departmentExists,
  validDepartmentId,
} = require("../utils/helpers");

const router = express.Router();

// Get members
router.get("/", (req, res) => {
  const scope = departmentScope(req, "m.department_id");

  const members = db
    .prepare(
      `
      SELECT m.*, d.name AS department_name
      FROM members m
      LEFT JOIN departments d ON d.id = m.department_id
      ${scope.sql}
      ORDER BY m.full_name
    `,
    )
    .all(...scope.params);

  res.json(members);
});

// Get a member
router.get("/:id", (req, res) => {
  const member = getMember(req.params.id);

  if (!member) {
    return error(res, "Member not found.", 404);
  }

  if (!canManageDepartment(req, member.department_id)) {
    return error(res, "Access denied.", 403);
  }

  res.json(member);
});

// Create member: Club Leader and HR only
router.post("/", allowRoles(LEADER, HR), (req, res) => {
  const { full_name, email, phone, department_id, status } = req.body ?? {};

  if (
    typeof full_name !== "string" ||
    !full_name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    !validDepartmentId(department_id)
  ) {
    return error(res, "Name, email and department are required.");
  }

  if (!departmentExists(department_id)) {
    return error(res, "Department not found.", 404);
  }

  if (status !== undefined && !MEMBER_STATUSES.includes(status)) {
    return error(res, "Invalid member status.");
  }

  try {
    const memberId = db.transaction(() => {
      const result = db
        .prepare(
          `
          INSERT INTO members
            (full_name, email, phone, department_id, status)
          VALUES (?, ?, ?, ?, ?)
        `,
        )
        .run(
          full_name.trim(),
          email.trim().toLowerCase(),
          phone || null,
          Number(department_id),
          status || "active",
        );

      logActivity(req, {
        action: "Created",
        target: `Member #${result.lastInsertRowid}`,
        description: `Created the member ${full_name.trim()}.`,
        departmentId: Number(department_id),
      });

      return result.lastInsertRowid;
    })();

    res.status(201).json(getMember(memberId));
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return error(res, "A member with this email already exists.", 409);
    }

    throw err;
  }
});

// Update member: Club Leader and HR only
router.put("/:id", allowRoles(LEADER, HR), (req, res) => {
  const existing = getMember(req.params.id);

  if (!existing) {
    return error(res, "Member not found.", 404);
  }

  const { full_name, email, phone, department_id, status } = req.body ?? {};

  const fullName = full_name ?? existing.full_name;
  const memberEmail = email ?? existing.email;
  const phoneNumber = phone ?? existing.phone;

  const departmentId =
    department_id === undefined ? existing.department_id : department_id;

  const memberStatus = status ?? existing.status;

  if (
    typeof fullName !== "string" ||
    !fullName.trim() ||
    typeof memberEmail !== "string" ||
    !memberEmail.trim()
  ) {
    return error(res, "Name and email are required.");
  }

  if (departmentId !== null && !validDepartmentId(departmentId)) {
    return error(res, "Invalid department.");
  }

  if (departmentId !== null && !departmentExists(departmentId)) {
    return error(res, "Department not found.", 404);
  }

  // Only Club Leader and HR member records can have no department.
  const linkedUser = db
    .prepare(
      `
      SELECT r.name AS role
      FROM users u
      JOIN roles r ON r.id = u.role_id
      WHERE u.member_id = ?
    `,
    )
    .get(req.params.id);

  if (
    departmentId === null &&
    (!linkedUser || ![LEADER, HR].includes(linkedUser.role))
  ) {
    return error(res, "This member must belong to a department.");
  }

  if (!MEMBER_STATUSES.includes(memberStatus)) {
    return error(res, "Invalid member status.");
  }

  try {
    db.transaction(() => {
      db.prepare(
        `
        UPDATE members
        SET full_name = ?,
            email = ?,
            phone = ?,
            department_id = ?,
            status = ?
        WHERE id = ?
      `,
      ).run(
        fullName.trim(),
        memberEmail.trim().toLowerCase(),
        phoneNumber,
        departmentId,
        memberStatus,
        req.params.id,
      );

      logActivity(req, {
        action: "Updated",
        target: `Member #${req.params.id}`,
        description: `Updated the information of ${fullName.trim()}.`,
        departmentId: departmentId === null ? null : Number(departmentId),
      });
    })();

    res.json(getMember(req.params.id));
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return error(res, "A member with this email already exists.", 409);
    }

    throw err;
  }
});

// Activate/deactivate member
router.patch("/:id/status", allowRoles(LEADER, HR, MANAGER), (req, res) => {
  const { status } = req.body ?? {};

  if (!MEMBER_STATUSES.includes(status)) {
    return error(res, "Invalid member status.");
  }

  const member = getMember(req.params.id);

  if (!member) {
    return error(res, "Member not found.", 404);
  }

  if (!canManageDepartment(req, member.department_id)) {
    return error(res, "Access denied.", 403);
  }

  // Department Managers cannot change another manager's member record.
  if (isManager(req)) {
    const linkedManager = db
      .prepare(
        `
        SELECT u.id
        FROM users u
        JOIN roles r ON r.id = u.role_id
        WHERE u.member_id = ? AND r.name = ?
      `,
      )
      .get(member.id, MANAGER);

    if (linkedManager) {
      return error(res, "You cannot change another manager's status.", 403);
    }
  }

  db.transaction(() => {
    db.prepare("UPDATE members SET status = ? WHERE id = ?").run(
      status,
      req.params.id,
    );

    logActivity(req, {
      action: "Updated",
      target: `Member #${member.id}`,
      description: `${status === "active" ? "Activated" : "Deactivated"} ${member.full_name}.`,
      departmentId: member.department_id,
    });
  })();

  res.json(getMember(req.params.id));
});

// Delete member: Club Leader and HR only
router.delete("/:id", allowRoles(LEADER, HR), (req, res) => {
  const member = getMember(req.params.id);

  if (!member) {
    return error(res, "Member not found.", 404);
  }

  const linkedUser = db
    .prepare("SELECT id FROM users WHERE member_id = ?")
    .get(req.params.id);

  if (linkedUser) {
    return error(
      res,
      "This member has a staff account. Deactivate the account instead.",
      409,
    );
  }

  try {
    db.transaction(() => {
      db.prepare("DELETE FROM members WHERE id = ?").run(req.params.id);

      logActivity(req, {
        action: "Deleted",
        target: `Member #${member.id}`,
        description: `Deleted the member ${member.full_name}.`,
        departmentId: member.department_id,
      });
    })();

    res.json({ message: "Member deleted." });
  } catch {
    return error(
      res,
      "Cannot delete this member because they are referenced elsewhere.",
      409,
    );
  }
});

module.exports = router;
