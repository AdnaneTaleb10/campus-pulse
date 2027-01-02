const db = require("../db/database");
const { logActivity } = require("./activityLogger");
const { MANAGER } = require("./helpers");
const { passwordProblem, hashPassword } = require("./passwords");

class ManagerError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function availableUsername(email) {
  const base = email
    .split("@")[0]
    .toLowerCase()
    .replace(/[^a-z0-9.]/g, ".");
  const taken = db.prepare("SELECT id FROM users WHERE username = ?");

  let username = base;
  for (let suffix = 2; taken.get(username); suffix++) {
    username = `${base}${suffix}`;
  }

  return username;
}

// Makes a member the only active manager of a department.
const assignManager = db.transaction(
  (req, departmentId, memberId, password) => {
    const department = db
      .prepare("SELECT id, name FROM departments WHERE id = ?")
      .get(departmentId);

    if (!department) {
      throw new ManagerError("Department not found.", 404);
    }

    const member = db
      .prepare("SELECT id, full_name, email, status FROM members WHERE id = ?")
      .get(memberId);

    if (!member) {
      throw new ManagerError("Member not found.", 404);
    }

    if (member.status !== "active") {
      throw new ManagerError("The manager must be an active member.");
    }

    const account = db
      .prepare(
        `
      SELECT u.id, u.is_active, u.department_id, r.name AS role
      FROM users u
      JOIN roles r ON r.id = u.role_id
      WHERE u.member_id = ?
    `,
      )
      .get(member.id);

    // A Club Leader or HR account must never be demoted or altered here.
    if (account && account.role !== MANAGER) {
      throw new ManagerError(
        `This member already has a ${account.role} account.`,
        409,
      );
    }

    if (account?.is_active) {
      if (account.department_id === department.id) return;

      throw new ManagerError("This member already manages a department.", 409);
    }

    const problem = !account && passwordProblem(password);

    if (problem) {
      throw new ManagerError(`Initial password: ${problem}`);
    }

    const { id: roleId } = db
      .prepare("SELECT id FROM roles WHERE name = ?")
      .get(MANAGER);

    db.prepare(
      // A replaced manager must not come back if their member is reactivated.
      "UPDATE users SET is_active = 0, suspended_by_member = 0 WHERE department_id = ? AND role_id = ?",
    ).run(department.id, roleId);

    db.prepare("UPDATE members SET department_id = ? WHERE id = ?").run(
      department.id,
      member.id,
    );

    if (account) {
      db.prepare(
        "UPDATE users SET department_id = ?, is_active = 1, suspended_by_member = 0 WHERE id = ?",
      ).run(department.id, account.id);
    } else {
      db.prepare(
        `
      INSERT INTO users
        (username, password_hash, role_id, member_id, department_id)
      VALUES (?, ?, ?, ?, ?)
    `,
      ).run(
        availableUsername(member.email),
        hashPassword(password),
        roleId,
        member.id,
        department.id,
      );
    }

    logActivity(req, {
      action: "Updated",
      target: `Department #${department.id}`,
      description: `Assigned ${member.full_name} as manager of ${department.name}.`,
      departmentId: department.id,
    });
  },
);

module.exports = { assignManager, ManagerError };
