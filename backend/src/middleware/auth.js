const db = require("../db/database");

// The account is reloaded on every request, so deactivating it or moving it to
// another department takes effect immediately.
function requireAuth(req, res, next) {
  const user =
    req.session.user &&
    db
      .prepare(
        `
        SELECT
          u.id,
          u.username,
          r.name AS role,
          u.member_id AS memberId,
          u.department_id AS departmentId
        FROM users u
        JOIN roles r ON r.id = u.role_id
        JOIN members m ON m.id = u.member_id
        WHERE u.id = ? AND u.is_active = 1 AND m.status = 'active'
      `,
      )
      .get(req.session.user.id);

  if (!user) {
    // A deactivated account must not regain its old session if re-enabled.
    if (req.session.user) {
      return req.session.destroy(() =>
        res.status(401).json({ message: "Authentication required." }),
      );
    }

    return res.status(401).json({ message: "Authentication required." });
  }

  req.session.user = user;
  next();
}

function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.session.user || !roles.includes(req.session.user.role)) {
      return res.status(403).json({ message: "Access denied." });
    }

    next();
  };
}

module.exports = { requireAuth, allowRoles };
