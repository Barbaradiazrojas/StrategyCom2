const { Pool } = require('pg');

const isDatabaseConfigured = Boolean(process.env.DATABASE_URL);
const pool = isDatabaseConfigured
  ? new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : undefined
  })
  : null;

async function initializeDatabase() {
  if (!isDatabaseConfigured) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('DATABASE_URL es obligatorio en producción; el almacenamiento JSON es solo para desarrollo');
    }
    return;
  }
  if (process.env.NODE_ENV === 'production' && !process.env.FRONTEND_URL) {
    throw new Error('FRONTEND_URL es obligatorio en producción para validar el origen de solicitudes');
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id text PRIMARY KEY,
      name text NOT NULL,
      email text NOT NULL UNIQUE,
      salt text NOT NULL,
      password_hash text NOT NULL,
      created_at timestamptz NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash text PRIMARY KEY,
      user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at bigint NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id);
    CREATE TABLE IF NOT EXISTS account_data (
      user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      key text NOT NULL,
      value text NOT NULL,
      PRIMARY KEY (user_id, key)
    );
    CREATE TABLE IF NOT EXISTS auth_rate_limits (
      bucket text PRIMARY KEY,
      count integer NOT NULL,
      reset_at bigint NOT NULL
    );
    CREATE INDEX IF NOT EXISTS auth_rate_limits_reset_at_idx ON auth_rate_limits(reset_at);
  `);
}

module.exports = { initializeDatabase, isDatabaseConfigured, pool };
