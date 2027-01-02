const session = require("express-session");
const db = require("../db/database");

const DAY = 24 * 60 * 60 * 1000;
const SESSION_MAX_AGE = 7 * DAY; // without activity
const SESSION_MAX_LIFETIME = 30 * DAY; // since sign-in, whatever the activity

const hardLimit = (data) => (data.createdAt ?? 0) + SESSION_MAX_LIFETIME;

const expiresAt = (data) =>
  Math.min(
    data.cookie.expires
      ? new Date(data.cookie.expires).getTime()
      : Date.now() + SESSION_MAX_AGE,
    hardLimit(data),
  );

// express-session store backed by the app database.
class SqliteSessionStore extends session.Store {
  get(sid, callback) {
    this.run(callback, () => {
      const row = db
        .prepare("SELECT data FROM sessions WHERE sid = ? AND expires_at > ?")
        .get(sid, Date.now());

      const data = row && JSON.parse(row.data);

      return data && hardLimit(data) > Date.now() ? data : null;
    });
  }

  set(sid, data, callback) {
    this.run(callback, () => {
      db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(Date.now());
      db.prepare(
        `
        INSERT INTO sessions (sid, data, expires_at) VALUES (?, ?, ?)
        ON CONFLICT (sid) DO UPDATE
          SET data = excluded.data, expires_at = excluded.expires_at
      `,
      ).run(sid, JSON.stringify(data), expiresAt(data));
    });
  }

  // Extends an active session. Never recreates one that was destroyed.
  touch(sid, data, callback) {
    this.run(callback, () => {
      db.prepare("UPDATE sessions SET expires_at = ? WHERE sid = ?").run(
        expiresAt(data),
        sid,
      );
    });
  }

  destroy(sid, callback) {
    this.run(callback, () => {
      db.prepare("DELETE FROM sessions WHERE sid = ?").run(sid);
    });
  }

  run(callback = () => {}, work) {
    let result;

    try {
      result = work();
    } catch (err) {
      return callback(err);
    }

    callback(null, result);
  }
}

module.exports = { SqliteSessionStore, SESSION_MAX_AGE };
