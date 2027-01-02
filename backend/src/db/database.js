const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

const dataDirectory = path.join(__dirname, "../../data");

if (!fs.existsSync(dataDirectory)) {
  fs.mkdirSync(dataDirectory, { recursive: true });
}

const db = new Database(path.join(dataDirectory, "campus-pulse.db"));

db.pragma("foreign_keys = ON");
db.exec(fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8"));

db.exec(`
  CREATE TABLE IF NOT EXISTS activity_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor_name TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    action TEXT NOT NULL,
    target TEXT NOT NULL,
    description TEXT NOT NULL,
    department_id INTEGER,
    department_name TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id)
      REFERENCES departments(id)
      ON DELETE SET NULL
  );
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'system'
      CHECK (type IN ('application', 'inquiry', 'system')),
    department_id INTEGER,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id)
      REFERENCES departments(id)
      ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS notification_reads (
    notification_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    read_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (notification_id, user_id),
    FOREIGN KEY (notification_id)
      REFERENCES notifications(id)
      ON DELETE CASCADE,
    FOREIGN KEY (user_id)
      REFERENCES users(id)
      ON DELETE CASCADE
  );
`);

// Login sessions, kept here so they survive server restarts.
db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    sid TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  );
`);

// Left behind by the removed email password recovery.
db.exec("DROP TABLE IF EXISTS password_resets");

// The one-manager-per-department triggers must ignore deactivated accounts,
// otherwise a manager can never be replaced.
const currentTriggers = db
  .prepare(
    `
    SELECT COUNT(*) AS count
    FROM sqlite_master
    WHERE type = 'trigger'
      AND name LIKE 'one_manager_per_department_%'
      AND sql LIKE '%is_active%'
  `,
  )
  .get().count;

if (currentTriggers < 2) {
  const managerTrigger = (name, event, excludeSelf) => `
    DROP TRIGGER IF EXISTS ${name};

    CREATE TRIGGER ${name}
    BEFORE ${event} ON users
    WHEN (SELECT name FROM roles WHERE id = NEW.role_id) = 'Department Manager'
    BEGIN
      SELECT CASE
        WHEN NEW.department_id IS NULL
        THEN RAISE(ABORT, 'Manager must belong to a department.')
        WHEN NEW.is_active = 1 AND EXISTS (
          SELECT 1 FROM users u
          JOIN roles r ON r.id = u.role_id
          WHERE r.name = 'Department Manager'
            AND u.department_id = NEW.department_id
            AND u.is_active = 1
            ${excludeSelf}
        )
        THEN RAISE(ABORT, 'Department already has a manager.')
      END;
    END;
  `;

  db.transaction(() => {
    db.exec(
      managerTrigger("one_manager_per_department_insert", "INSERT", "") +
        managerTrigger(
          "one_manager_per_department_update",
          "UPDATE OF role_id, department_id, is_active",
          "AND u.id != OLD.id",
        ),
    );
  })();
}

// Marks logins disabled because their member record was deactivated, so that
// reactivating the member can restore exactly those.
const userColumns = db.pragma("table_info(users)").map((column) => column.name);

if (!userColumns.includes("suspended_by_member")) {
  db.exec(
    "ALTER TABLE users ADD COLUMN suspended_by_member INTEGER NOT NULL DEFAULT 0",
  );
}

// Covers members deactivated before logins followed their status.
db.exec(`
  UPDATE users
  SET is_active = 0, suspended_by_member = 1
  WHERE is_active = 1
    AND member_id IN (SELECT id FROM members WHERE status = 'inactive')
    AND role_id != (SELECT id FROM roles WHERE name = 'Club Leader');
`);

// HR works for the whole club: neither the login nor its member record may have
// a department. Clear old assignments first, then let triggers hold the rule.
const HR_ROLE = "(SELECT id FROM roles WHERE name = 'HR')";

db.transaction(() => {
  const cleared =
    db
      .prepare(
        `UPDATE users SET department_id = NULL
         WHERE department_id IS NOT NULL AND role_id = ${HR_ROLE}`,
      )
      .run().changes +
    db
      .prepare(
        `UPDATE members SET department_id = NULL
         WHERE department_id IS NOT NULL
           AND id IN (SELECT member_id FROM users WHERE role_id = ${HR_ROLE})`,
      )
      .run().changes;

  if (cleared) {
    console.log(`Removed ${cleared} department assignment(s) from HR accounts.`);
  }

  const hrUserTrigger = (name, event) => `
    CREATE TRIGGER IF NOT EXISTS ${name}
    BEFORE ${event} ON users
    WHEN NEW.role_id = ${HR_ROLE} AND (
      NEW.department_id IS NOT NULL
      OR (SELECT department_id FROM members WHERE id = NEW.member_id) IS NOT NULL
    )
    BEGIN
      SELECT RAISE(ABORT, 'HR accounts cannot belong to a department.');
    END;
  `;

  db.exec(
    hrUserTrigger("hr_without_department_insert", "INSERT") +
      hrUserTrigger(
        "hr_without_department_update",
        "UPDATE OF role_id, department_id, member_id",
      ) +
      `
    CREATE TRIGGER IF NOT EXISTS hr_without_department_member
    BEFORE UPDATE OF department_id ON members
    WHEN NEW.department_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM users WHERE member_id = NEW.id AND role_id = ${HR_ROLE}
    )
    BEGIN
      SELECT RAISE(ABORT, 'HR accounts cannot belong to a department.');
    END;
  `,
  );
})();

module.exports = db;
