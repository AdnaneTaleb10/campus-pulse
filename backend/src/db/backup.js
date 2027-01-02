// Copies the database to backend/data/backups: npm run db:backup
//
// Also runs before every db:seed. Safe while the backend is running. The
// database is opened read-only, not through ./database.js, which may alter it.
const Database = require("better-sqlite3");
const fs = require("fs");
const path = require("path");

const DATA = path.join(__dirname, "../../data");
const SOURCE = path.join(DATA, "campus-pulse.db");
const BACKUPS = path.join(DATA, "backups");

async function main() {
  if (!fs.existsSync(SOURCE)) {
    console.log("No database yet, nothing to back up.");
    return;
  }

  // Backups hold personal data and password hashes: owner access only.
  process.umask(0o077);
  fs.mkdirSync(BACKUPS, { recursive: true });

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const target = path.join(BACKUPS, `campus-pulse-${stamp}.db`);
  const source = new Database(SOURCE, { readonly: true });

  try {
    await source.backup(target);

    const copy = new Database(target, { readonly: true });
    const result = copy.pragma("integrity_check", { simple: true });
    copy.close();

    if (result !== "ok") throw new Error(`integrity check: ${result}`);
  } catch (error) {
    fs.rmSync(target, { force: true });
    throw error;
  } finally {
    source.close();
  }

  console.log(`Backup saved to ${path.relative(process.cwd(), target)}`);
}

main().catch((error) => {
  console.error(`Backup failed: ${error.message}`);
  process.exit(1);
});
