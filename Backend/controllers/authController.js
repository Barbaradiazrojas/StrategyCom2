const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const { promisify } = require('util');
const { isDatabaseConfigured, pool } = require('../utils/database');

const scrypt = promisify(crypto.scrypt);
const storePath = path.join(__dirname, '..', 'data', 'auth-store.json');
let writeQueue = Promise.resolve();
const SESSION_COOKIE = 'strategycom_session';
const SESSION_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

function cookieOptions() {
  const sameSite = (process.env.COOKIE_SAME_SITE
    || (process.env.NODE_ENV === 'production' ? 'none' : 'lax')).toLowerCase();
  if (!['lax', 'strict', 'none'].includes(sameSite)) {
    throw new Error('COOKIE_SAME_SITE debe ser lax, strict o none');
  }
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite,
    path: '/api',
    maxAge: SESSION_MAX_AGE
  };
}

function setSessionCookie(res, token) {
  res.cookie(SESSION_COOKIE, token, cookieOptions());
}

function clearSessionCookie(res) {
  const { maxAge, ...options } = cookieOptions();
  res.clearCookie(SESSION_COOKIE, options);
}

async function readStore() {
  try {
    const raw = await fs.readFile(storePath, 'utf8');
    const store = JSON.parse(raw);
    if (!Array.isArray(store.users) || !Array.isArray(store.sessions)) {
      throw new Error('El archivo local de autenticación tiene un formato inválido');
    }
    return store;
  } catch (error) {
    if (error.code === 'ENOENT') return { users: [], sessions: [] };
    throw error;
  }
}

function updateStore(update) {
  const operation = writeQueue.then(async () => {
    const store = await readStore();
    const result = await update(store);
    await fs.mkdir(path.dirname(storePath), { recursive: true });
    await fs.writeFile(storePath, JSON.stringify(store, null, 2), { mode: 0o600 });
    return result;
  });
  writeQueue = operation.catch(() => undefined);
  return operation;
}

function isWinazDemoAccount(email) {
  const demoAccountEmail = process.env.WINAZ_DEMO_ACCOUNT_EMAIL?.trim().toLowerCase();
  return Boolean(
    demoAccountEmail
      && typeof email === 'string'
      && email.trim().toLowerCase() === demoAccountEmail
  );
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    isWinazDemo: isWinazDemoAccount(user.email)
  };
}

function tokenHash(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

async function createSession(user) {
  const token = crypto.randomBytes(32).toString('base64url');
  const expiresAt = Date.now() + SESSION_MAX_AGE;
  if (isDatabaseConfigured) {
    await pool.query('DELETE FROM sessions WHERE expires_at <= $1', [Date.now()]);
    await pool.query(
      'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)',
      [tokenHash(token), user.id, expiresAt]
    );
  } else {
    await updateStore((store) => {
      store.sessions = store.sessions.filter((session) => session.expiresAt > Date.now());
      store.sessions.push({ tokenHash: tokenHash(token), userId: user.id, expiresAt });
    });
  }
  return { token, user: publicUser(user) };
}

async function insertUser(user) {
  if (!isDatabaseConfigured) {
    return updateStore((store) => {
      if (store.users.some((existing) => existing.email === user.email)) {
        const error = new Error('Ya existe una cuenta con ese correo');
        error.status = 409;
        throw error;
      }
      store.users.push(user);
      return user;
    });
  }

  try {
    await pool.query(
      `INSERT INTO users (id, name, email, salt, password_hash, created_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [user.id, user.name, user.email, user.salt, user.passwordHash, user.createdAt]
    );
    return user;
  } catch (error) {
    if (error.code === '23505') {
      const duplicateError = new Error('Ya existe una cuenta con ese correo');
      duplicateError.status = 409;
      throw duplicateError;
    }
    throw error;
  }
}

function validateCredentials(email, password) {
  return typeof email === 'string'
    && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    && typeof password === 'string'
    && password.length >= 8;
}

const authController = {
  async register(req, res, next) {
    try {
      const { name, email, password } = req.body;
      if (typeof name !== 'string' || !name.trim() || !validateCredentials(email, password)) {
        return res.status(422).json({
          error: 'Ingresa un nombre, correo válido y una contraseña de al menos 8 caracteres'
        });
      }

      const normalizedEmail = email.trim().toLowerCase();
      const salt = crypto.randomBytes(16).toString('hex');
      const passwordHash = (await scrypt(password, salt, 64)).toString('hex');
      const user = {
        id: crypto.randomUUID(),
        name: name.trim(),
        email: normalizedEmail,
        salt,
        passwordHash,
        createdAt: new Date().toISOString()
      };

      const registeredUser = await insertUser(user);
      const session = await createSession(registeredUser);
      setSessionCookie(res, session.token);
      res.status(201).json({ user: session.user });
    } catch (error) {
      next(error);
    }
  },

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      if (!validateCredentials(email, password)) {
        return res.status(422).json({ error: 'Correo o contraseña inválidos' });
      }

      const normalizedEmail = email.trim().toLowerCase();
      const store = isDatabaseConfigured ? null : await readStore();
      const user = isDatabaseConfigured
        ? (await pool.query(
          'SELECT id, name, email, salt, password_hash AS "passwordHash" FROM users WHERE email = $1',
          [normalizedEmail]
        )).rows[0]
        : store.users.find((candidate) => candidate.email === normalizedEmail);
      if (!user) return res.status(401).json({ error: 'Correo o contraseña incorrectos' });

      const submittedHash = await scrypt(password, user.salt, 64);
      const savedHash = Buffer.from(user.passwordHash, 'hex');
      if (submittedHash.length !== savedHash.length || !crypto.timingSafeEqual(submittedHash, savedHash)) {
        return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
      }

      const session = await createSession(user);
      setSessionCookie(res, session.token);
      res.json({ user: session.user });
    } catch (error) {
      next(error);
    }
  },

  async verify(req, res) {
    res.json({ user: req.user });
  },

  async updateProfile(req, res, next) {
    try {
      const { name, email } = req.body || {};
      if (name === undefined && email === undefined) {
        return res.status(422).json({ error: 'Incluye al menos un campo para actualizar' });
      }
      if (name !== undefined && (typeof name !== 'string' || !name.trim() || name.trim().length > 100)) {
        return res.status(422).json({ error: 'El nombre debe tener entre 1 y 100 caracteres' });
      }
      if (email !== undefined
        && (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))) {
        return res.status(422).json({ error: 'Ingresa un correo válido' });
      }

      let updatedUser;
      if (isDatabaseConfigured) {
        try {
          const result = await pool.query(
            `UPDATE users
             SET name = COALESCE($2, name), email = COALESCE($3, email)
             WHERE id = $1
             RETURNING id, name, email`,
            [
              req.user.id,
              name === undefined ? null : name.trim(),
              email === undefined ? null : email.trim().toLowerCase()
            ]
          );
          updatedUser = result.rows[0];
          if (!updatedUser) {
            const error = new Error('Usuario no encontrado');
            error.status = 404;
            throw error;
          }
        } catch (error) {
          if (error.code === '23505') {
            const duplicateError = new Error('Ya existe una cuenta con ese correo');
            duplicateError.status = 409;
            throw duplicateError;
          }
          throw error;
        }
      } else {
        updatedUser = await updateStore((store) => {
          const user = store.users.find((item) => item.id === req.user.id);
          if (!user) {
            const error = new Error('Usuario no encontrado');
            error.status = 404;
            throw error;
          }

          const normalizedEmail = email === undefined ? user.email : email.trim().toLowerCase();
          if (store.users.some((item) => item.id !== user.id && item.email === normalizedEmail)) {
            const error = new Error('Ya existe una cuenta con ese correo');
            error.status = 409;
            throw error;
          }
          if (name !== undefined) user.name = name.trim();
          if (email !== undefined) user.email = normalizedEmail;
          return publicUser(user);
        });
      }

      updatedUser = publicUser(updatedUser);
      req.user = updatedUser;
      res.json({ user: updatedUser });
    } catch (error) {
      next(error);
    }
  },

  async logout(req, res, next) {
    try {
      const currentTokenHash = tokenHash(req.token);
      if (isDatabaseConfigured) {
        await pool.query('DELETE FROM sessions WHERE token_hash = $1', [currentTokenHash]);
      } else {
        await updateStore((store) => {
          store.sessions = store.sessions.filter((session) => session.tokenHash !== currentTokenHash);
        });
      }
      clearSessionCookie(res);
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  }
};

async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[SESSION_COOKIE];
    if (!token) {
      return res.status(401).json({ error: 'Debes iniciar sesión' });
    }

    let user;
    let expiresAt;
    if (isDatabaseConfigured) {
      const { rows } = await pool.query(
        `SELECT u.id, u.name, u.email, s.expires_at AS "expiresAt"
         FROM sessions s JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = $1`,
        [tokenHash(token)]
      );
      ({ expiresAt, ...user } = rows[0] || {});
    } else {
      const store = await readStore();
      const session = store.sessions.find((item) => item.tokenHash === tokenHash(token));
      expiresAt = session?.expiresAt;
      user = session && store.users.find((item) => item.id === session.userId);
    }
    if (!user?.id || Number(expiresAt) <= Date.now()) {
      return res.status(401).json({ error: 'La sesión expiró; inicia sesión nuevamente' });
    }

    req.user = publicUser(user);
    req.token = token;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  authController,
  requireAuth,
  SESSION_COOKIE,
  cookieOptions,
  isWinazDemoAccount
};
