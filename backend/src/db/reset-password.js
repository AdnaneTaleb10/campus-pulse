// Sets a new password for a staff account whose owner forgot it. Needs access to
// the server.
//   npm run reset:password -- someone@example.com
require("dotenv").config();

const readline = require("readline");
const { Writable } = require("stream");
const db = require("./database");
const { passwordProblem } = require("../utils/passwords");
const { setPassword } = require("../utils/accounts");

// Reads a line without echoing it.
function askHidden(question) {
  const silent = new Writable({ write: (chunk, encoding, done) => done() });
  const input = readline.createInterface({
    input: process.stdin,
    output: silent,
    terminal: Boolean(process.stdin.isTTY),
  });

  process.stdout.write(question);

  return new Promise((resolve) => {
    input.once("line", (line) => {
      // Resolve first: close() fires the handler below straight away.
      resolve(line);
      input.close();
      process.stdout.write("\n");
    });
    input.once("close", () => resolve(""));
  });
}

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();

  if (!email) {
    throw new Error("Usage: npm run reset:password -- <email>");
  }

  const user = db
    .prepare(
      `
      SELECT u.id, u.is_active
      FROM users u
      JOIN members m ON m.id = u.member_id
      WHERE lower(m.email) = ?
    `,
    )
    .get(email);

  if (!user) {
    throw new Error("No staff account uses that email.");
  }

  const password = await askHidden("New password: ");
  const problem = passwordProblem(password);

  if (problem) {
    throw new Error(problem);
  }

  setPassword(user.id, password);

  console.log("Password updated and existing sessions signed out.");

  if (!user.is_active) {
    console.log("Note: this account is inactive and still cannot sign in.");
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
