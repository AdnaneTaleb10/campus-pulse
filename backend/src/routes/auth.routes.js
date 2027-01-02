const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db/database");
const { requireAuth } = require("../middleware/auth");
const { currentUser, error } = require("../utils/helpers");
const { createLimiter, tooMany } = require("../utils/rateLimit");
const { passwordProblem, hashPassword } = require("../utils/passwords");
const { setPassword } = require("../utils/accounts");

const router = express.Router();

const WINDOW = 15 * 60 * 1000;
// Per address and email, so a stranger can't lock a user out from elsewhere.
const loginByAccount = createLimiter({ limit: 5, windowMs: WINDOW });
// Per address, against trying many emails.
const loginByAddress = createLimiter({ limit: 30, windowMs: WINDOW });
const passwordChecks = createLimiter({ limit: 5, windowMs: WINDOW });

// Compared against when no account matches, so both cases take as long.
const DUMMY_HASH = hashPassword("no-such-account");

// Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    return error(res, "Email and password are required.");
  }

  // Unknown emails are counted like real ones, so limits reveal nothing.
  const account = `${req.ip} ${email.trim().toLowerCase()}`;
  const wait = Math.max(
    loginByAccount.retryAfter(account),
    loginByAddress.retryAfter(req.ip),
  );

  if (wait) return tooMany(res, wait, "failed sign-in attempts");

  // Counted before the slow comparison so parallel guesses can't slip through.
  loginByAccount.hit(account);
  loginByAddress.hit(req.ip);

  const user = db
    .prepare(
      `
      SELECT u.*, r.name AS role_name
      FROM users u
      JOIN roles r ON r.id = u.role_id
      JOIN members m ON m.id = u.member_id
      WHERE m.email = ? AND u.is_active = 1 AND m.status = 'active'
    `,
    )
    .get(email.trim());

  const matches = await bcrypt.compare(
    password,
    user?.password_hash ?? DUMMY_HASH,
  );

  if (!user || !matches) {
    return error(res, "Invalid email or password.", 401);
  }

  loginByAccount.reset(account);
  loginByAddress.undo(req.ip);

  req.session.regenerate((err) => {
    if (err) {
      return error(res, "Could not create session.", 500);
    }

    req.session.createdAt = Date.now();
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

// Logout
router.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return error(res, "Could not end session.", 500);
    }

    res.clearCookie("campuspulse.sid");
    res.json({ message: "Logged out successfully." });
  });
});

// Change own password
router.post("/password", requireAuth, async (req, res) => {
  const { current_password, new_password } = req.body ?? {};
  const { id } = currentUser(req);

  if (typeof current_password !== "string" || !current_password) {
    return error(res, "Enter your current password.");
  }

  const problem = passwordProblem(new_password);
  if (problem) return error(res, problem);

  if (new_password === current_password) {
    return error(res, "The new password must differ from the current one.");
  }

  const wait = passwordChecks.retryAfter(id);
  if (wait) return tooMany(res, wait, "wrong passwords");
  passwordChecks.hit(id);

  const { password_hash } = db
    .prepare("SELECT password_hash FROM users WHERE id = ?")
    .get(id);

  // 400, not 401: the session is fine, only the typed password is wrong.
  if (!(await bcrypt.compare(current_password, password_hash))) {
    return error(res, "The current password is incorrect.");
  }

  passwordChecks.reset(id);

  setPassword(id, new_password, req.sessionID);

  // A new session ID for this browser, keeping the original 30-day limit.
  const { user, createdAt } = req.session;

  req.session.regenerate((err) => {
    if (err) return error(res, "Could not create session.", 500);

    Object.assign(req.session, { user, createdAt });
    res.json({ message: "Password changed." });
  });
});

// Get current user
router.get("/me", requireAuth, (req, res) => {
  res.json({ user: currentUser(req) });
});

module.exports = router;
