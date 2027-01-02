const db = require("../db/database");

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

const EVENT_STATUSES = ["upcoming", "ongoing", "completed", "cancelled"];

const MEMBER_STATUSES = ["active", "inactive"];

function currentUser(req) {
  return req.session.user;
}

function isLeader(req) {
  return currentUser(req).role === LEADER;
}

function isManager(req) {
  return currentUser(req).role === MANAGER;
}

function canManageDepartment(req, departmentId) {
  const user = currentUser(req);

  return (
    user.role === LEADER ||
    user.role === HR ||
    (user.role === MANAGER &&
      departmentId !== null &&
      departmentId !== undefined &&
      Number(user.departmentId) === Number(departmentId))
  );
}

function departmentScope(req, column = "department_id") {
  if (!isManager(req)) {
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

const MEMBER_SELECT = `
  SELECT
    m.*,
    d.name AS department_name,
    EXISTS (SELECT 1 FROM users u WHERE u.member_id = m.id) AS has_account,
    EXISTS (
      SELECT 1
      FROM users u
      JOIN roles r ON r.id = u.role_id
      WHERE u.member_id = m.id
        AND u.is_active = 1
        AND r.name = 'Department Manager'
    ) AS is_manager,
    (
      SELECT r.name
      FROM users u
      JOIN roles r ON r.id = u.role_id
      WHERE u.member_id = m.id
    ) AS account_role
  FROM members m
  LEFT JOIN departments d ON d.id = m.department_id
`;

function getMember(id) {
  return db.prepare(`${MEMBER_SELECT} WHERE m.id = ?`).get(id);
}

function getEvent(id) {
  return db
    .prepare(
      `
      SELECT e.*, d.name AS department_name
      FROM events e
      LEFT JOIN departments d ON d.id = e.department_id
      WHERE e.id = ?
    `,
    )
    .get(id);
}

function departmentExists(id) {
  return db.prepare("SELECT id FROM departments WHERE id = ?").get(id);
}

function validDepartmentId(id) {
  return Number.isInteger(Number(id)) && Number(id) > 0;
}

function validEventCapacity(capacity) {
  return (
    capacity === null ||
    capacity === undefined ||
    (Number.isInteger(Number(capacity)) && Number(capacity) > 0)
  );
}

module.exports = {
  LEADER,
  HR,
  MANAGER,
  EVENT_CATEGORIES,
  EVENT_STATUSES,
  MEMBER_STATUSES,
  currentUser,
  isLeader,
  isManager,
  canManageDepartment,
  departmentScope,
  error,
  MEMBER_SELECT,
  getMember,
  getEvent,
  departmentExists,
  validDepartmentId,
  validEventCapacity,
};
