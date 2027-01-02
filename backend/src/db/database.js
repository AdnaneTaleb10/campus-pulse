const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

const dataDirectory = path.join(__dirname, "../../data");

if (!fs.existsSync(dataDirectory)) {
  fs.mkdirSync(dataDirectory, { recursive: true });
}

const db = new Database(path.join(dataDirectory, "campus-pulse.db"));

db.pragma("foreign_keys = ON");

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

// The one-manager-per-department triggers must ignore deactivated accounts,
// otherwise a manager can never be replaced.
const outdatedTriggers = db
  .prepare(
    `
    SELECT COUNT(*) AS count
    FROM sqlite_master
    WHERE type = 'trigger'
      AND name LIKE 'one_manager_per_department_%'
      AND sql NOT LIKE '%is_active%'
  `,
  )
  .get().count;

if (outdatedTriggers) {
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

module.exports = db;
