const db = require("../db/database");

function createNotification({ title, message, type, departmentId }) {
  db.prepare(
    `
    INSERT INTO notifications (title, message, type, department_id)
    VALUES (?, ?, ?, ?)
  `,
  ).run(title, message, type, departmentId);
}

// Records an activity and its notification together. Call it inside the same
// transaction as the change it describes.
const logActivity = db.transaction((req, entry) => {
  const {
    action,
    target,
    description,
    departmentId = null,
    notificationType = "system",
  } = entry;

  const department = departmentId
    ? db.prepare("SELECT name FROM departments WHERE id = ?").get(departmentId)
    : null;

  db.prepare(
    `
    INSERT INTO activity_logs (
      actor_name,
      actor_role,
      action,
      target,
      description,
      department_id,
      department_name
    )
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `,
  ).run(
    req.session.user.username,
    req.session.user.role,
    action,
    target,
    description,
    departmentId,
    department?.name ?? null,
  );

  // "Member #5" + "Created" becomes "Member created".
  const [subject] = target.split(" ");

  createNotification({
    title: `${subject} ${action.toLowerCase()}`,
    message: description,
    type: notificationType,
    departmentId,
  });
});

module.exports = { logActivity, createNotification };
