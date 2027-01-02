const express = require("express");
const db = require("../db/database");
const { allowRoles } = require("../middleware/auth");
const { logActivity } = require("../utils/activityLogger");
const { HR, currentUser, error } = require("../utils/helpers");

const { offerUndo, UndoError } = require("../utils/undo");

const router = express.Router();

// Returns a rejected application to the pending list.
function reopen(req, id) {
  const application = db
    .prepare("SELECT * FROM applications WHERE id = ?")
    .get(id);

  if (application?.status !== "rejected") {
    throw new UndoError("This application has changed since.");
  }

  const newer = db
    .prepare(
      "SELECT 1 FROM applications WHERE email = ? AND status = 'pending'",
    )
    .get(application.email);

  if (newer) {
    throw new UndoError("This person has already applied again.");
  }

  db.prepare(
    `
    UPDATE applications
    SET status = 'pending', reviewed_by = NULL, reviewed_at = NULL
    WHERE id = ?
  `,
  ).run(id);
  logActivity(req, {
    action: "Restored",
    target: `Application #${id}`,
    description: `Undid the rejection of the application of ${application.full_name}.`,
    departmentId: application.department_id,
    notificationType: "application",
  });

  return `The application of ${application.full_name} is pending again.`;
}

// Get all applications
router.get("/", allowRoles(HR), (req, res) => {
  const applications = db
    .prepare(
      `
      SELECT a.*, d.name AS department_name
      FROM applications a
      LEFT JOIN departments d ON d.id = a.department_id
      ORDER BY a.submitted_at DESC
    `,
    )
    .all();

  res.json(applications);
});

// Accept or reject an application
router.patch("/:id/status", allowRoles(HR), (req, res) => {
  const { status, department_id } = req.body ?? {};

  if (!["accepted", "rejected"].includes(status)) {
    return error(res, "Status must be accepted or rejected.");
  }

  const reviewApplication = db.transaction(() => {
    const application = db
      .prepare(
        `
        SELECT *
        FROM applications
        WHERE id = ? AND status = 'pending'
      `,
      )
      .get(req.params.id);

    if (!application) {
      return { found: false };
    }

    // The reviewer may place an accepted applicant in another department.
    if (status === "accepted" && department_id !== undefined) {
      application.department_id = department_id;
    }

    let memberId = null;

    if (status === "accepted") {
      if (
        !application.department_id ||
        !db
          .prepare("SELECT id FROM departments WHERE id = ?")
          .get(application.department_id)
      ) {
        throw new Error("Application has an invalid department.");
      }

      const existingMember = db
        .prepare("SELECT id FROM members WHERE email = ?")
        .get(application.email);

      if (existingMember) {
        throw new Error("A member with this email already exists.");
      }

      const member = db
        .prepare(
          `
          INSERT INTO members (
            full_name,
            email,
            phone,
            department_id
          )
          VALUES (?, ?, ?, ?)
        `,
        )
        .run(
          application.full_name,
          application.email,
          application.phone,
          application.department_id,
        );

      memberId = Number(member.lastInsertRowid);
    }

    db.prepare(
      `
      UPDATE applications
      SET status = ?,
          department_id = ?,
          reviewed_by = ?,
          reviewed_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `,
    ).run(
      status,
      application.department_id,
      currentUser(req).id,
      req.params.id,
    );

    logActivity(req, {
      action: status === "accepted" ? "Accepted" : "Rejected",
      target: `Application #${application.id}`,
      description: `${status === "accepted" ? "Accepted" : "Rejected"} the application of ${application.full_name}.`,
      departmentId: application.department_id,
      notificationType: "application",
    });

    return { found: true, memberId };
  });

  try {
    const result = reviewApplication();

    if (!result.found) {
      return error(res, "Pending application not found.", 404);
    }

    res.json({
      message: `Application ${status}.`,
      ...(result.memberId !== null ? { memberId: result.memberId } : {}),
      // Accepting creates a member, so only a rejection can be taken back.
      ...(status === "rejected"
        ? {
            undo: offerUndo(req, {
              roles: [HR],
              reverse: (undoReq) => reopen(undoReq, Number(req.params.id)),
            }),
          }
        : {}),
    });
  } catch (err) {
    if (err.message === "Application has an invalid department.") {
      return error(res, err.message, 400);
    }

    if (
      err.message.includes("UNIQUE constraint failed") ||
      err.message === "A member with this email already exists."
    ) {
      return error(res, "A member with this email already exists.", 409);
    }

    console.error(err);
    return error(res, "Could not review application.", 500);
  }
});

module.exports = router;
