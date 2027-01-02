// Counts events per key in memory and blocks the key once it reaches the limit.
// Counters reset when the server restarts.
function createLimiter({ limit, windowMs }) {
  const entries = new Map();

  function current(key) {
    const entry = entries.get(key);

    if (entry && entry.resetAt <= Date.now()) {
      entries.delete(key);
      return undefined;
    }

    return entry;
  }

  return {
    // Seconds left to wait, or 0 when the key may proceed.
    retryAfter(key) {
      const entry = current(key);

      return entry && entry.count >= limit
        ? Math.ceil((entry.resetAt - Date.now()) / 1000)
        : 0;
    },

    hit(key) {
      // Keep abandoned keys from piling up.
      if (entries.size > 10000) [...entries.keys()].forEach(current);

      const entry = current(key) ?? { count: 0, resetAt: Date.now() + windowMs };
      entry.count += 1;
      // The cooldown starts when the limit is reached.
      if (entry.count === limit) entry.resetAt = Date.now() + windowMs;
      entries.set(key, entry);
    },

    undo(key) {
      const entry = current(key);
      if (entry) entry.count -= 1;
    },

    reset(key) {
      entries.delete(key);
    },
  };
}

function tooMany(res, seconds, what) {
  const minutes = Math.ceil(seconds / 60);

  return res
    .set("Retry-After", String(seconds))
    .status(429)
    .json({
      message: `Too many ${what}. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
    });
}

module.exports = { createLimiter, tooMany };
