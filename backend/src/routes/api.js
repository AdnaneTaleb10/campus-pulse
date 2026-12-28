const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db/database");
const { requireAuth, allowRoles } = require("../middleware/auth");

const router = express.Router();

const LEADER = "Club Leader";
const HR = "HR";
const MANAGER = "Department Manager";

const EVENT_CATEGORIES = [
  "Frontend",
  "Backend",
  "UI/UX",
  "Design",
  "Photography",
  "Mobile Development",
  "Cybersecurity",
];

function currentUser(req) {
  return req.session.user;
}

function isLeader(req) {
  return currentUser(req).role === LEADER;
}

function canManageDepartment(req, departmentId) {
  const user = currentUser(req);

  return (
    user.role === LEADER ||
    user.role === HR ||
    (user.role === MANAGER &&
      Number(user.departmentId) === Number(departmentId))
  );
}

function departmentScope(req, column = "department_id") {
  if (isLeader(req) || currentUser(req).role !== MANAGER) {
    return { sql: "", params: [] };
  }

  return {
    sql: ` WHERE ${column} = ?`,
    params: [currentUser(req).departmentId],
  };
}

function error(res, message, status = 400) {
  return res.status(status).json({ message });
}

function getMember(id) {
  return db
    .prepare(
      `
      SELECT m.*, d.name AS department_name
      FROM members m
      LEFT JOIN departments d ON d.id = m.department_id
      WHERE m.id = ?
      `,
    )
    .get(id);
}

// Authentication

router.post("/auth/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return error(res, "Username and password are required.");
  }

  const user = db
    .prepare(
      `
      SELECT u.*, r.name AS role_name
      FROM users u
      JOIN roles r ON r.id = u.role_id
      WHERE u.username = ? AND u.is_active = 1
      `,
    )
    .get(username);

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return error(res, "Invalid username or password.", 401);
  }

  req.session.regenerate((err) => {
    if (err) return error(res, "Could not create session.", 500);

    req.session.user = {
      id: user.id,
      username: user.username,
      role: user.role_name,
      memberId: user.member_id,
      departmentId: user.department_id,
    };

    res.json({ user: req.session.user });
  });
});

router.post("/auth/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) return error(res, "Could not end session.", 500);

    res.clearCookie("campuspulse.sid");
    res.json({ message: "Logged out successfully." });
  });
});

router.get("/auth/me", requireAuth, (req, res) => {
  res.json({ user: currentUser(req) });
});

// Public a_events

router.get("/events", (req, res) => {
  const events = db
    .prepare(
      `
      SELECT e.*, d.name AS department_name
      FROM events e
      LEFT JOIN departments d ON d.id = e.department_id
      WHERE e.status != 'cancelled'
      ORDER BY e.event_date ASC
      `,
    )
    .all();

  res.json(events);
});

router.get("/events/:id", (req, res) => {
  const event = db
    .prepare(
      `
      SELECT e.*, d.name AS department_name
      FROM events e
      LEFT JOIN departments d ON d.id = e.department_id
      WHERE e.id = ? AND e.status != 'cancelled'
      `,
    )
    .get(req.params.id);

  if (!event) return error(res, "Event not found.", 404);

  res.json(event);
});

// Public departments

router.get("/departments", (req, res) => {
  const departments = db
    .prepare("SELECT id, name, description FROM departments ORDER BY name")
    .all();

  res.json(departments);
});

// Public applications

router.post("/applications", (req, res) => {
  const { full_name, email, phone, department_id, answers } = req.body;

  if (!full_name || !email || !department_id) {
    return error(res, "Name, email and department are required.");
  }

  const department = db
    .prepare("SELECT id FROM departments WHERE id = ?")
    .get(department_id);

  if (!department) return error(res, "Department not found.", 404);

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
      email.trim().toLowerCase(),
      phone || null,
      department_id,
      answers ? JSON.stringify(answers) : null,
    );

  res.status(201).json({
    message: "Application submitted successfully.",
    id: result.lastInsertRowid,
  });
});

// Protected API

router.use("/admin", requireAuth);

// Dashboard

router.get("/admin/dashboard", (req, res) => {
  const user = currentUser(req);
  const isDepartmentManager = user.role === MANAGER;

  const departmentFilter = isDepartmentManager
    ? " WHERE department_id = ?"
    : "";

  const params = isDepartmentManager ? [user.departmentId] : [];

  const memberCount = db
    .prepare(`SELECT COUNT(*) AS count FROM members${departmentFilter}`)
    .get(...params).count;

  const eventCount = db
    .prepare(`SELECT COUNT(*) AS count FROM events${departmentFilter}`)
    .get(...params).count;

  const applicationCount =
    isLeader(req) || user.role === HR
      ? db
          .prepare(
            "SELECT COUNT(*) AS count FROM applications WHERE status = 'pending'",
          )
          .get().count
      : 0;

  const departmentCount =
    isLeader(req) || user.role === HR
      ? db.prepare("SELECT COUNT(*) AS count FROM departments").get().count
      : 1;

  res.json({
    members: memberCount,
    events: eventCount,
    pendingApplications: applicationCount,
    departments: departmentCount,
  });
});

// Departments

router.get("/admin/departments", (req, res) => {
  if (currentUser(req).role === MANAGER) {
    const department = db
      .prepare("SELECT * FROM departments WHERE id = ?")
      .get(currentUser(req).departmentId);

    return res.json(department ? [department] : []);
  }

  res.json(db.prepare("SELECT * FROM departments ORDER BY name").all());
});

router.post("/admin/departments", allowRoles(LEADER, HR), (req, res) => {
  const { name, description } = req.body;

  if (!name?.trim()) {
    return error(res, "Department name is required.");
  }

  try {
    const result = db
      .prepare("INSERT INTO departments (name, description) VALUES (?, ?)")
      .run(name.trim(), description || null);

    res
      .status(201)
      .json(
        db
          .prepare("SELECT * FROM departments WHERE id = ?")
          .get(result.lastInsertRowid),
      );
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return error(res, "Department already exists.", 409);
    }
    throw err;
  }
});

router.put("/admin/departments/:id", allowRoles(LEADER, HR), (req, res) => {
  const { name, description } = req.body;

  if (!name?.trim()) {
    return error(res, "Department name is required.");
  }

  const result = db
    .prepare(
      `
      UPDATE departments
      SET name = ?, description = ?
      WHERE id = ?
      `,
    )
    .run(name.trim(), description || null, req.params.id);

  if (!result.changes) {
    return error(res, "Department not found.", 404);
  }

  res.json(
    db.prepare("SELECT * FROM departments WHERE id = ?").get(req.params.id),
  );
});

router.delete("/admin/departments/:id", allowRoles(LEADER, HR), (req, res) => {
  try {
    const result = db
      .prepare("DELETE FROM departments WHERE id = ?")
      .run(req.params.id);

    if (!result.changes) {
      return error(res, "Department not found.", 404);
    }

    res.json({ message: "Department deleted." });
  } catch {
    return error(res, "Cannot delete a department that is in use.", 409);
  }
});

// members

router.get("/admin/members", (req, res) => {
  const scope = departmentScope(req);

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

router.get("/admin/members/:id", (req, res) => {
  const member = getMember(req.params.id);

  if (!member) return error(res, "Member not found.", 404);

  if (!canManageDepartment(req, member.department_id)) {
    return error(res, "Access denied.", 403);
  }

  res.json(member);
});

router.post("/admin/members", allowRoles(LEADER, HR, MANAGER), (req, res) => {
  const { full_name, email, phone, department_id, status } = req.body;

  if (!full_name?.trim() || !email?.trim() || !department_id) {
    return error(res, "Name, email and department are required.");
  }

  if (!canManageDepartment(req, department_id)) {
    return error(res, "You cannot add members to this department.", 403);
  }

  try {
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
        department_id,
        status || "active",
      );

    res.status(201).json(getMember(result.lastInsertRowid));
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return error(res, "A member with this email already exists.", 409);
    }
    throw err;
  }
});

router.put(
  "/admin/members/:id",
  allowRoles(LEADER, HR, MANAGER),
  (req, res) => {
    const existing = getMember(req.params.id);

    if (!existing) return error(res, "Member not found.", 404);

    if (
      !canManageDepartment(req, existing.department_id) ||
      (req.body.department_id &&
        !canManageDepartment(req, req.body.department_id))
    ) {
      return error(res, "You cannot manage this member.", 403);
    }

    const fullName = req.body.full_name ?? existing.full_name;
    const email = req.body.email ?? existing.email;
    const phone = req.body.phone ?? existing.phone;
    const departmentId = req.body.department_id ?? existing.department_id;
    const status = req.body.status ?? existing.status;

    if (!fullName.trim() || !email.trim()) {
      return error(res, "Name and email are required.");
    }

    try {
      db.prepare(
        `
        UPDATE members
        SET full_name = ?, email = ?, phone = ?,
            department_id = ?, status = ?
        WHERE id = ?
        `,
      ).run(
        fullName.trim(),
        email.trim().toLowerCase(),
        phone,
        departmentId,
        status,
        req.params.id,
      );

      res.json(getMember(req.params.id));
    } catch (err) {
      if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
        return error(res, "A member with this email already exists.", 409);
      }
      throw err;
    }
  },
);

router.delete(
  "/admin/members/:id",
  allowRoles(LEADER, HR, MANAGER),
  (req, res) => {
    const member = getMember(req.params.id);

    if (!member) return error(res, "Member not found.", 404);

    if (!canManageDepartment(req, member.department_id)) {
      return error(res, "Access denied.", 403);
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
      db.prepare("DELETE FROM members WHERE id = ?").run(req.params.id);
      res.json({ message: "Member deleted." });
    } catch {
      return error(
        res,
        "Cannot delete this member because they are referenced elsewhere.",
        409,
      );
    }
  },
);

// A_Events

router.get("/admin/events", (req, res) => {
  const scope = departmentScope(req);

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

router.post("/admin/events", allowRoles(LEADER, MANAGER), (req, res) => {
  const {
    title,
    description,
    category,
    event_date,
    location,
    capacity,
    status,
    department_id,
  } = req.body;

  if (!title?.trim() || !event_date) {
    return error(res, "Event title and date are required.");
  }

  if (!EVENT_CATEGORIES.includes(category)) {
    return error(res, "Invalid event category.");
  }

  if (
    !isLeader(req) &&
    (!department_id || !canManageDepartment(req, department_id))
  ) {
    return error(res, "You can only create a_events for your department.", 403);
  }

  const result = db
    .prepare(
      `
      INSERT INTO events
        (title, description, category, event_date, location, capacity,
         status, department_id, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
    )
    .run(
      title.trim(),
      description || null,
      category,
      event_date,
      location || null,
      capacity || null,
      status || "upcoming",
      department_id || null,
      currentUser(req).id,
    );

  res
    .status(201)
    .json(
      db
        .prepare("SELECT * FROM a_events WHERE id = ?")
        .get(result.lastInsertRowid),
    );
});

router.put("/admin/events/:id", allowRoles(LEADER, MANAGER), (req, res) => {
  const existing = db
    .prepare("SELECT * FROM a_events WHERE id = ?")
    .get(req.params.id);

  if (!existing) return error(res, "Event not found.", 404);

  if (
    !canManageDepartment(req, existing.department_id) ||
    (req.body.department_id &&
      !canManageDepartment(req, req.body.department_id))
  ) {
    return error(res, "You cannot manage this event.", 403);
  }

  const value = (key) => req.body[key] ?? existing[key];

  if (!EVENT_CATEGORIES.includes(value("category"))) {
    return error(res, "Invalid event category.");
  }

  db.prepare(
    `
    UPDATE events
    SET title = ?, description = ?, category = ?, event_date = ?,
        location = ?, capacity = ?, status = ?, department_id = ?
    WHERE id = ?
    `,
  ).run(
    value("title"),
    value("description"),
    value("category"),
    value("event_date"),
    value("location"),
    value("capacity"),
    value("status"),
    value("department_id"),
    req.params.id,
  );

  res.json(db.prepare("SELECT * FROM a_events WHERE id = ?").get(req.params.id));
});

router.delete("/admin/events/:id", allowRoles(LEADER, MANAGER), (req, res) => {
  const event = db
    .prepare("SELECT * FROM a_events WHERE id = ?")
    .get(req.params.id);

  if (!event) return error(res, "Event not found.", 404);

  if (!canManageDepartment(req, event.department_id)) {
    return error(res, "Access denied.", 403);
  }

  db.prepare("DELETE FROM a_events WHERE id = ?").run(req.params.id);

  res.json({ message: "Event deleted." });
});

// Applications: only Club Leader and HR

router.get("/admin/applications", allowRoles(LEADER, HR), (req, res) => {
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

router.patch(
  "/admin/applications/:id/status",
  allowRoles(LEADER, HR),
  (req, res) => {
    const { status } = req.body;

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

      let memberId = null;

      if (status === "accepted") {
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
              full_name, email, phone, department_id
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
            reviewed_by = ?,
            reviewed_at = CURRENT_TIMESTAMP
        WHERE id = ?
        `,
      ).run(status, currentUser(req).id, req.params.id);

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
      });
    } catch (err) {
      if (
        err.message.includes("UNIQUE constraint failed") ||
        err.message === "A member with this email already exists."
      ) {
        return error(res, "A member with this email already exists.", 409);
      }

      console.error(err);
      return error(res, "Could not review application.", 500);
    }
  },
);

module.exports = router;
