const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db/database");
const { requireAuth } = require("../middleware/auth");
const { currentUser, error } = require("../utils/helpers");

const router = express.Router();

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

  const user = db
    .prepare(
      `
      SELECT u.*, r.name AS role_name
      FROM users u
      JOIN roles r ON r.id = u.role_id
      JOIN members m ON m.id = u.member_id
      WHERE m.email = ? AND u.is_active = 1
    `,
    )
    .get(email.trim());

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return error(res, "Invalid email or password.", 401);
  }

  req.session.regenerate((err) => {
    if (err) {
      return error(res, "Could not create session.", 500);
    }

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

// Get current user
router.get("/me", requireAuth, (req, res) => {
  res.json({ user: currentUser(req) });
});

module.exports = router;
