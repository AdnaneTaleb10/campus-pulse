const db = require("../db/database");
const { LEADER, MANAGER } = require("./helpers");
const { hashPassword } = require("./passwords");

// Signs an account out everywhere, optionally sparing one session.
function destroySessions(userId, exceptSid = "") {
  db.prepare(
    "DELETE FROM sessions WHERE json_extract(data, '$.user.id') = ? AND sid != ?",
  ).run(userId, exceptSid);
}

const setPassword = db.transaction((userId, password, exceptSid) => {
  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
    hashPassword(password),
    userId,
  );
  destroySessions(userId, exceptSid);
});

function getAccount(memberId) {
  return db
    .prepare(
      `
      SELECT u.id, u.is_active, u.department_id, u.suspended_by_member,
             r.name AS role
      FROM users u
      JOIN roles r ON r.id = u.role_id
      WHERE u.member_id = ?
    `,
    )
    .get(memberId);
}

// Keeps a staff login in step with its member record. Call it inside the same
// transaction as the status change. Returns true when an active member is left
// with a login that stays disabled.
function syncAccountStatus(memberId, status) {
  const account = getAccount(memberId);
  if (!account || account.role === LEADER) return false;

  if (status === "inactive") {
    if (account.is_active) {
      db.prepare(
        "UPDATE users SET is_active = 0, suspended_by_member = 1 WHERE id = ?",
      ).run(account.id);
    }

    destroySessions(account.id);
    return false;
  }

  // Only undo a suspension; a replaced manager stays disabled.
  if (!account.suspended_by_member) return !account.is_active;

  const blocked =
    account.role === MANAGER &&
    db
      .prepare(
        `
        SELECT 1
        WHERE EXISTS (
          SELECT 1 FROM users
          WHERE department_id = @department AND role_id =
            (SELECT role_id FROM users WHERE id = @user)
            AND is_active = 1
        )
        OR (SELECT department_id FROM members WHERE id = @member)
          IS NOT @department
      `,
      )
      .get({
        department: account.department_id,
        user: account.id,
        member: memberId,
      });

  db.prepare(
    "UPDATE users SET is_active = ?, suspended_by_member = 0 WHERE id = ?",
  ).run(blocked ? 0 : 1, account.id);

  return Boolean(blocked);
}

module.exports = {
  setPassword,
  getAccount,
  syncAccountStatus,
};
