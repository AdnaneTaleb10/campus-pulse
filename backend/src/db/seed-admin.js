require("dotenv").config();

const bcrypt = require("bcryptjs");
const db = require("./database");

const { ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_NAME, ADMIN_EMAIL } = process.env;

if (!ADMIN_USERNAME || !ADMIN_PASSWORD || !ADMIN_EMAIL) {
  console.error("Set ADMIN_USERNAME, ADMIN_PASSWORD and ADMIN_EMAIL in .env");
  process.exit(1);
}

if (db.prepare("SELECT id FROM users WHERE username = ?").get(ADMIN_USERNAME)) {
  console.error("This administrator already exists.");
  process.exit(1);
}

const role = db.prepare(
  "SELECT id FROM roles WHERE name = 'Club Leader'"
).get();

const createAdmin = db.transaction(() => {
  const member = db.prepare(`
    INSERT INTO members (full_name, email)
    VALUES (?, ?)
  `).run(
    ADMIN_NAME || "Club Leader",
    ADMIN_EMAIL.trim().toLowerCase()
  );

  const passwordHash = bcrypt.hashSync(ADMIN_PASSWORD, 12);

  db.prepare(`
    INSERT INTO users (username, password_hash, role_id, member_id)
    VALUES (?, ?, ?, ?)
  `).run(
    ADMIN_USERNAME,
    passwordHash,
    role.id,
    member.lastInsertRowid
  );
});

try {
  createAdmin();
  console.log("Club Leader account created successfully.");
} catch (err) {
  console.error("Could not create administrator:", err.message);
  process.exitCode = 1;
} finally {
  db.close();
}
