const express = require("express");
const db = require("../db/database");
const { allowRoles } = require("../middleware/auth");
const { logActivity } = require("../utils/activityLogger");

const {
  LEADER,
  MANAGER,
  EVENT_CATEGORIES,
  EVENT_STATUSES,
  currentUser,
  isManager,
  canManageDepartment,
  departmentScope,
  error,
  getEvent,
  departmentExists,
  validDepartmentId,
  validEventCapacity,
} = require("../utils/helpers");

const { offerUndo, restoreRow, UndoError } = require("../utils/undo");

const router = express.Router();

const getRow = (id) => db.prepare("SELECT * FROM events WHERE id = ?").get(id);

// Get events
router.get("/", allowRoles(LEADER, MANAGER), (req, res) => {
  const scope = departmentScope(req, "e.department_id");

  const events = db
    .prepare(
      `
      SELECT e.*, d.name AS department_name
      FROM events e
      LEFT JOIN departments d ON d.id = e.department_id
      ${scope.sql}
      ORDER BY e.event_date DESC
    `,
    )
    .all(...scope.params);

  res.json(events);
});

// Create event: Club Leader and Department Manager
router.post("/", allowRoles(LEADER, MANAGER), (req, res) => {
  const {
    title,
    description,
    category = "Frontend",
    event_date,
    location,
    capacity,
    status = "upcoming",
    department_id,
  } = req.body ?? {};

  if (
    typeof title !== "string" ||
    !title.trim() ||
    typeof event_date !== "string" ||
    !event_date.trim()
  ) {
    return error(res, "Event title and date are required.");
  }

  if (!EVENT_CATEGORIES.includes(category)) {
    return error(res, "Invalid event category.");
  }

  if (!EVENT_STATUSES.includes(status)) {
    return error(res, "Invalid event status.");
  }

  if (
    capacity === null ||
    capacity === undefined ||
    !validEventCapacity(capacity)
  ) {
    return error(res, "A valid event capacity is required.");
  }

  let departmentId = department_id ?? null;

  if (isManager(req)) {
    departmentId = currentUser(req).departmentId;

    if (!departmentId) {
      return error(res, "Your account is not assigned to a department.", 403);
    }
  }

  if (
    departmentId !== null &&
    (!validDepartmentId(departmentId) || !departmentExists(departmentId))
  ) {
    return error(res, "Department not found.", 404);
  }

  const eventId = db.transaction(() => {
    const result = db
      .prepare(
        `
        INSERT INTO events
          (title, description, category, event_date, location,
           capacity, status, department_id, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      )
      .run(
        title.trim(),
        description || null,
        category,
        event_date,
        location || null,
        capacity,
        status,
        departmentId,
        currentUser(req).id,
      );

    logActivity(req, {
      action: "Created",
      target: `Event #${result.lastInsertRowid}`,
      description: `Created the event ${title.trim()}.`,
      departmentId: departmentId === null ? null : Number(departmentId),
    });

    return result.lastInsertRowid;
  })();

  res.status(201).json(getEvent(eventId));
});

// Update event: Club Leader and Department Manager
router.put("/:id", allowRoles(LEADER, MANAGER), (req, res) => {
  const existing = getEvent(req.params.id);

  if (!existing) {
    return error(res, "Event not found.", 404);
  }

  if (!canManageDepartment(req, existing.department_id)) {
    return error(res, "Access denied.", 403);
  }

  const body = req.body ?? {};

  const title = body.title ?? existing.title;
  const description = body.description ?? existing.description;
  const category = body.category ?? existing.category;
  const eventDate = body.event_date ?? existing.event_date;
  const location = body.location ?? existing.location;
  const capacity = body.capacity ?? existing.capacity;
  const status = body.status ?? existing.status;

  const departmentId =
    body.department_id === undefined
      ? existing.department_id
      : body.department_id;

  if (typeof title !== "string" || !title.trim()) {
    return error(res, "Event title is required.");
  }

  if (typeof eventDate !== "string" || !eventDate.trim()) {
    return error(res, "Event date is required.");
  }

  if (!EVENT_CATEGORIES.includes(category)) {
    return error(res, "Invalid event category.");
  }

  if (!EVENT_STATUSES.includes(status)) {
    return error(res, "Invalid event status.");
  }

  if (
    capacity === null ||
    capacity === undefined ||
    !validEventCapacity(capacity)
  ) {
    return error(res, "A valid event capacity is required.");
  }

  if (isManager(req)) {
    if (departmentId === null || !canManageDepartment(req, departmentId)) {
      return error(res, "You can only manage events in your department.", 403);
    }
  }

  if (
    departmentId !== null &&
    (!validDepartmentId(departmentId) || !departmentExists(departmentId))
  ) {
    return error(res, "Department not found.", 404);
  }

  // Cancelled events are hidden from the public site.
  let action = "Updated";
  let summary = `Updated the event ${title.trim()}.`;

  if (status !== existing.status) {
    if (status === "cancelled") action = "Unpublished";
    else if (existing.status === "cancelled") action = "Published";

    summary = `Changed the status of the event ${title.trim()} from ${existing.status} to ${status}.`;
  }

  const before = getRow(existing.id);

  db.transaction(() => {
    db.prepare(
      `
      UPDATE events
      SET title = ?,
          description = ?,
          category = ?,
          event_date = ?,
          location = ?,
          capacity = ?,
          status = ?,
          department_id = ?
      WHERE id = ?
    `,
    ).run(
      title.trim(),
      description || null,
      category,
      eventDate,
      location || null,
      capacity,
      status,
      departmentId,
      req.params.id,
    );

    logActivity(req, {
      action,
      target: `Event #${existing.id}`,
      description: summary,
      departmentId: departmentId === null ? null : Number(departmentId),
    });
  })();

  const after = getRow(existing.id);
  const undo =
    action === "Unpublished" &&
    offerUndo(req, {
      roles: [LEADER, MANAGER],
      departmentId: isManager(req) ? before.department_id : null,
      reverse: (undoReq) => {
        const current = getRow(before.id);

        if (JSON.stringify(current) !== JSON.stringify(after)) {
          throw new UndoError("This event has changed since.");
        }

        db.prepare(
          `
          UPDATE events
          SET title = @title, description = @description, category = @category,
              event_date = @event_date, location = @location,
              capacity = @capacity, status = @status,
              department_id = @department_id
          WHERE id = @id
        `,
        ).run(before);
        logActivity(undoReq, {
          action: "Restored",
          target: `Event #${before.id}`,
          description: `Undid the cancellation of the event ${before.title}.`,
          departmentId: before.department_id,
        });

        return `${before.title} is no longer cancelled.`;
      },
    });

  res.json({ ...getEvent(req.params.id), ...(undo ? { undo } : {}) });
});

// Delete event: Club Leader and Department Manager
router.delete("/:id", allowRoles(LEADER, MANAGER), (req, res) => {
  const event = getEvent(req.params.id);

  if (!event) {
    return error(res, "Event not found.", 404);
  }

  if (!canManageDepartment(req, event.department_id)) {
    return error(res, "Access denied.", 403);
  }

  const row = getRow(event.id);

  db.transaction(() => {
    db.prepare("DELETE FROM events WHERE id = ?").run(req.params.id);

    logActivity(req, {
      action: "Deleted",
      target: `Event #${event.id}`,
      description: `Deleted the event ${event.title}.`,
      departmentId: event.department_id,
    });
  })();

  const undo = offerUndo(req, {
    roles: [LEADER, MANAGER],
    departmentId: isManager(req) ? row.department_id : null,
    reverse: (undoReq) => {
      restoreRow("events", row);
      logActivity(undoReq, {
        action: "Restored",
        target: `Event #${row.id}`,
        description: `Restored the deleted event ${row.title}.`,
        departmentId: row.department_id,
      });

      return `${row.title} was restored.`;
    },
  });

  res.json({ message: "Event deleted.", undo });
});

module.exports = router;
