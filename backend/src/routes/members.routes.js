const express = require("express");
const db = require("../db/database");
const { allowRoles } = require("../middleware/auth");
const { logActivity } = require("../utils/activityLogger");

const {
  LEADER,
  HR,
  MANAGER,
  MEMBER_STATUSES,
  isLeader,
  isManager,
  canManageDepartment,
  departmentScope,
  error,
  MEMBER_SELECT,
  getMember,
  departmentExists,
  validDepartmentId,
} = require("../utils/helpers");

const {
  getAccount,
  syncAccountStatus,
} = require("../utils/accounts");
const { offerUndo, restoreRow, UndoError } = require("../utils/undo");

const router = express.Router();

// The Club Leader signs in with this record: only they may change its email,
// and deactivating it would lock the club out.
function leaderProtection(req, member, { email, status }) {
  if (member.account_role !== LEADER) return null;

  if (email !== undefined && !isLeader(req)) {
    const changed =
      String(email).trim().toLowerCase() !== member.email.toLowerCase();

    if (changed) return "Only the Club Leader can change their own email.";
  }

  return status === "inactive"
    ? "The Club Leader cannot be deactivated."
    : null;
}

// Get members
router.get("/", (req, res) => {
  const scope = departmentScope(req, "m.department_id");

  const members = db
    .prepare(`${MEMBER_SELECT} ${scope.sql} ORDER BY m.full_name`)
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

  const forbidden = leaderProtection(req, existing, {
    email: email ?? undefined,
    status,
  });

  if (forbidden) {
    return error(res, forbidden, 403);
  }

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
  const linkedUser = getAccount(req.params.id);

  if (
    departmentId === null &&
    (!linkedUser || ![LEADER, HR].includes(linkedUser.role))
  ) {
    return error(res, "This member must belong to a department.");
  }

  if (linkedUser?.role === HR && departmentId !== null) {
    return error(res, "HR accounts cannot belong to a department.");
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
        // Left byte for byte for others: login matches it exactly.
        existing.account_role === LEADER && !isLeader(req)
          ? existing.email
          : memberEmail.trim().toLowerCase(),
        phoneNumber,
        departmentId,
        memberStatus,
        req.params.id,
      );

      if (memberStatus !== existing.status) {
        syncAccountStatus(existing.id, memberStatus);
      }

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

  // Status controls staff logins, so managers may only change regular members.
  if (isManager(req) && member.account_role) {
    return error(res, "You cannot change a staff member's status.", 403);
  }

  const forbidden = leaderProtection(req, member, { status });

  if (forbidden) {
    return error(res, forbidden, 403);
  }

  const loginDisabled = db.transaction(() => {
    db.prepare("UPDATE members SET status = ? WHERE id = ?").run(
      status,
      req.params.id,
    );

    const disabled = syncAccountStatus(member.id, status);

    logActivity(req, {
      action: "Updated",
      target: `Member #${member.id}`,
      description: `${status === "active" ? "Activated" : "Deactivated"} ${member.full_name}.`,
      departmentId: member.department_id,
    });

    return disabled;
  })();

  const undo =
    status === "inactive" &&
    member.status === "active" &&
    offerUndo(req, {
      roles: [LEADER, HR, MANAGER],
      departmentId: isManager(req) ? member.department_id : null,
      reverse: (undoReq) => {
        if (getMember(member.id)?.status !== "inactive") {
          throw new UndoError("This member has changed since.");
        }

        db.prepare("UPDATE members SET status = 'active' WHERE id = ?").run(
          member.id,
        );
        const disabled = syncAccountStatus(member.id, "active");

        logActivity(undoReq, {
          action: "Restored",
          target: `Member #${member.id}`,
          description: `Undid the deactivation of ${member.full_name}.`,
          departmentId: member.department_id,
        });

        return disabled
          ? `${member.full_name} is active again, but their staff login stays disabled.`
          : `${member.full_name} is active again.`;
      },
    });

  res.json({
    ...getMember(req.params.id),
    login_disabled: loginDisabled,
    ...(undo ? { undo } : {}),
  });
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

  const row = db.prepare("SELECT * FROM members WHERE id = ?").get(member.id);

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

    const undo = offerUndo(req, {
      roles: [LEADER, HR],
      reverse: (undoReq) => {
        restoreRow("members", row);
        logActivity(undoReq, {
          action: "Restored",
          target: `Member #${row.id}`,
          description: `Restored the deleted member ${row.full_name}.`,
          departmentId: row.department_id,
        });

        return `${row.full_name} was restored.`;
      },
    });

    res.json({ message: "Member deleted.", undo });
  } catch {
    return error(
      res,
      "Cannot delete this member because they are referenced elsewhere.",
      409,
    );
  }
});

module.exports = router;
