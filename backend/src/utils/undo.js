const { randomUUID } = require("crypto");
const db = require("../db/database");
const { currentUser, canManageDepartment } = require("./helpers");

// How long the toast offering Undo stays on screen.
const UNDO_WINDOW = 8000;
// The click still has to reach the server.
const GRACE = 1500;

// Kept in memory: an offer lives for seconds and belongs to one user.
const offers = new Map();

class UndoError extends Error {
  constructor(message, status = 409) {
    super(message);
    this.status = status;
  }
}

// Registers how to reverse a change that was just made. `reverse` runs in a
// transaction and throws UndoError when that is no longer safe.
function offerUndo(req, { roles, departmentId = null, reverse }) {
  const now = Date.now();

  for (const [id, offer] of offers) {
    if (offer.expiresAt <= now) offers.delete(id);
  }

  const id = randomUUID();

  offers.set(id, {
    userId: currentUser(req).id,
    roles,
    departmentId,
    reverse,
    expiresAt: now + UNDO_WINDOW + GRACE,
  });

  return { id, expires_in: UNDO_WINDOW };
}

function runUndo(req, id) {
  const offer = offers.get(id);
  const user = currentUser(req);

  // Same answer for unknown, used, expired and someone else's offers.
  if (
    !offer ||
    offer.userId !== user.id ||
    offer.expiresAt <= Date.now()
  ) {
    throw new UndoError("This action can no longer be undone.", 410);
  }

  offers.delete(id);

  // The account may have lost the permission since.
  if (
    !offer.roles.includes(user.role) ||
    (offer.departmentId !== null &&
      !canManageDepartment(req, offer.departmentId))
  ) {
    throw new UndoError("Access denied.", 403);
  }

  try {
    return db.transaction(() => offer.reverse(req))();
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      throw new UndoError(
        "Could not undo: the same name or email is in use again.",
      );
    }

    if (err.code?.startsWith("SQLITE_CONSTRAINT")) {
      throw new UndoError("Could not undo: related records have changed.");
    }

    throw err;
  }
}

// Puts a deleted row back with its original id.
function restoreRow(table, row) {
  const columns = Object.keys(row);

  db.prepare(
    `INSERT INTO ${table} (${columns.join(", ")})
     VALUES (${columns.map((column) => `@${column}`).join(", ")})`,
  ).run(row);
}

module.exports = { offerUndo, runUndo, restoreRow, UndoError };
