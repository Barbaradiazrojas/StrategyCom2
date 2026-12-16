const fs = require('fs/promises');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const { initializeDatabase, isDatabaseConfigured, pool } = require('../utils/database');
const { normalizeLegacyPlan, PLANS_KEY } = require('../utils/businessPlanStore');

async function readJsonIfPresent(filePath, fallback) {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return fallback;
    throw error;
  }
}

async function migrate() {
  if (!isDatabaseConfigured) {
    throw new Error('Configura DATABASE_URL antes de importar datos');
  }

  const dataDirectory = path.join(__dirname, '..', 'data');
  const authStore = await readJsonIfPresent(
    path.join(dataDirectory, 'auth-store.json'),
    { users: [] }
  );
  const accountData = await readJsonIfPresent(
    path.join(dataDirectory, 'account-data.json'),
    {}
  );
  const legacyAnalyses = await readJsonIfPresent(
    path.join(dataDirectory, 'strategic-analysis.json'),
    {}
  );
  if (!Array.isArray(authStore.users) || !accountData || typeof accountData !== 'object') {
    throw new Error('Los archivos JSON locales tienen un formato inválido');
  }
  if (!legacyAnalyses || typeof legacyAnalyses !== 'object' || Array.isArray(legacyAnalyses)) {
    throw new Error('El archivo JSON de análisis estratégicos tiene un formato inválido');
  }

  const knownUserIds = new Set(authStore.users.map((user) => user.id));
  const warnOrphan = (userId) => console.warn(`Omitiendo datos de la cuenta ${userId}: no existe en auth-store.json`);

  let migratedAnalyses = 0;
  for (const [key, analysis] of Object.entries(legacyAnalyses)) {
    const suffix = '_problem_analysis';
    if (!key.endsWith(suffix)) continue;
    const userId = key.slice(0, -suffix.length);
    if (!knownUserIds.has(userId)) {
      warnOrphan(userId);
      continue;
    }
    const items = accountData[userId] || (accountData[userId] = {});
    if (!items || typeof items !== 'object' || Array.isArray(items)) {
      throw new Error(`Los datos de la cuenta ${userId} tienen un formato inválido`);
    }

    let plans;
    if (items[PLANS_KEY] !== undefined) {
      plans = JSON.parse(items[PLANS_KEY]);
      if (!Array.isArray(plans) || plans.some((plan) => (
        !plan || typeof plan.id !== 'string' || typeof plan.name !== 'string'
      ))) {
        throw new Error(`Los planes de la cuenta ${userId} tienen un formato inválido`);
      }
    } else {
      const currentPlanKey = `strategyCom_currentPlan:${userId}`;
      const currentPlan = items[currentPlanKey]
        ? normalizeLegacyPlan(JSON.parse(items[currentPlanKey]))
        : normalizeLegacyPlan({});
      plans = [currentPlan];
    }

    if (!plans.length) plans.push(normalizeLegacyPlan({}));
    if (!plans[0].problemAnalysis) {
      plans[0].problemAnalysis = { ...analysis, businessPlanId: plans[0].id };
      items[PLANS_KEY] = JSON.stringify(plans);
      migratedAnalyses += 1;
    }
  }

  await initializeDatabase();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const user of authStore.users) {
      await client.query(
        `INSERT INTO users (id, name, email, salt, password_hash, created_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (id) DO NOTHING`,
        [user.id, user.name, user.email, user.salt, user.passwordHash, user.createdAt]
      );
    }

    for (const [userId, values] of Object.entries(accountData)) {
      if (!knownUserIds.has(userId)) {
        warnOrphan(userId);
        continue;
      }
      if (!values || typeof values !== 'object' || Array.isArray(values)) {
        throw new Error(`Los datos de la cuenta ${userId} tienen un formato inválido`);
      }
      for (const [key, value] of Object.entries(values)) {
        if (typeof value !== 'string') {
          throw new Error(`El dato ${key} de la cuenta ${userId} no es texto`);
        }
        await client.query(
          `INSERT INTO account_data (user_id, key, value)
           VALUES ($1, $2, $3)
           ON CONFLICT (user_id, key) DO NOTHING`,
          [userId, key, value]
        );
      }
    }
    await client.query('COMMIT');
    console.log(`Migrated ${authStore.users.length} users, account data, and ${migratedAnalyses} legacy analyses to PostgreSQL.`);
    console.log('Existing PostgreSQL records were preserved; users must sign in again.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

migrate().catch((error) => {
  console.error('PostgreSQL migration failed:', error.message);
  process.exitCode = 1;
});
