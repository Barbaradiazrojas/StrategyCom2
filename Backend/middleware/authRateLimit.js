const crypto = require('crypto');
const { isDatabaseConfigured, pool } = require('../utils/database');

function createAuthRateLimit({
  limit = 10,
  windowMs = 15 * 60 * 1000,
  now = Date.now,
  databaseEnabled = isDatabaseConfigured,
  database = pool,
  keyPrefix = 'auth'
} = {}) {
  const buckets = new Map();
  let requestsSinceCleanup = 0;

  return async function authRateLimit(req, res, next) {
    try {
      const address = req.ip || req.socket?.remoteAddress || 'unknown';
      const addressHash = crypto.createHash('sha256').update(address).digest('hex');
      const bucket = `${keyPrefix}:${addressHash}`;
      const currentTime = now();
      let count;
      let resetAt;
      requestsSinceCleanup += 1;

      if (databaseEnabled) {
        const result = await database.query(
          `INSERT INTO auth_rate_limits (bucket, count, reset_at)
           VALUES ($1, 1, $2)
           ON CONFLICT (bucket) DO UPDATE SET
             count = CASE
               WHEN auth_rate_limits.reset_at <= $3 THEN 1
               ELSE auth_rate_limits.count + 1
             END,
             reset_at = CASE
               WHEN auth_rate_limits.reset_at <= $3 THEN $2
               ELSE auth_rate_limits.reset_at
             END
           RETURNING count, reset_at`,
          [bucket, currentTime + windowMs, currentTime]
        );
        ({ count, reset_at: resetAt } = result.rows[0]);
      } else {
        const current = buckets.get(bucket);
        if (!current || current.resetAt <= currentTime) {
          resetAt = currentTime + windowMs;
          count = 1;
        } else {
          resetAt = current.resetAt;
          count = current.count + 1;
        }
        buckets.set(bucket, { count, resetAt });
        if (buckets.size > 10_000 && requestsSinceCleanup >= 100) {
          for (const [key, value] of buckets) {
            if (value.resetAt <= currentTime) buckets.delete(key);
          }
          requestsSinceCleanup = 0;
        }
      }

      if (databaseEnabled && requestsSinceCleanup >= 100) {
        await database.query(
          'DELETE FROM auth_rate_limits WHERE reset_at <= $1',
          [currentTime]
        );
        requestsSinceCleanup = 0;
      }

      if (count > limit) {
        const retryAfter = Math.max(1, Math.ceil((Number(resetAt) - currentTime) / 1000));
        res.set('Retry-After', String(retryAfter));
        return res.status(429).json({ error: 'Demasiados intentos. Intenta nuevamente más tarde.' });
      }

      return next();
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = { createAuthRateLimit };
