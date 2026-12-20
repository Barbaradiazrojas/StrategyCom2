const fs = require('fs/promises');
const path = require('path');
const { isDatabaseConfigured, pool } = require('./database');

const storePath = path.join(__dirname, '..', 'data', 'account-data.json');
const MAX_VALUE_BYTES = 2 * 1024 * 1024;
const allowedKeys = new Set([
  'strategyCom_problemAnalysis',
  'strategyCom_porter',
  'strategyCom_pestel',
  'strategyCom_canvas',
  'strategyCom_benchmarking',
  'operationsBudgetData',
  'ganttChart',
  'flowDiagram',
  'marketSegmentation',
  'marketResearch',
  'marketingObjectives',
  'marketSegments',
  'demandForecast',
  'marketingBudget',
  'workingCapitalData',
  'sensitivityAnalysisData',
  'scenarioAnalysisData',
  'riskAnalysisData',
  'revenueEstimationData',
  'initialInvestmentData',
  'financialObjectivesData',
  'financedFlowData',
  'depreciationData',
  'creditAnalysisData',
  'cashFlowData',
  'strategyCom_strategicObjectives',
  'strategyCom_missionVision',
  'hrObjectives',
  'organizationalStructure',
  'strategyCom_qualityControl',
  'strategyCom_logistics',
  'strategyCom_activeBusinessPlan',
  'strategyCom_businessPlans'
]);

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isAllowedStorageKey(key) {
  return typeof key === 'string'
    && (allowedKeys.has(key)
      || /^strategyCom_(?:currentPlan|problemAnalysis|qualityControl|logistics):[A-Za-z0-9_-]{1,120}$/.test(key));
}

function validateStorageValue(value) {
  return typeof value === 'string'
    && Buffer.byteLength(value, 'utf8') <= MAX_VALUE_BYTES;
}

function createAccountDataStore(filePath = storePath) {
  let writeQueue = Promise.resolve();

  async function readStore() {
    try {
      const store = JSON.parse(await fs.readFile(filePath, 'utf8'));
      if (!isRecord(store)) throw new Error('El almacenamiento de datos de cuentas tiene un formato inválido');
      return store;
    } catch (error) {
      if (error.code === 'ENOENT') return {};
      throw error;
    }
  }

  function updateStore(update) {
    const operation = writeQueue.then(async () => {
      const store = await readStore();
      const result = update(store);
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      const temporaryPath = `${filePath}.${process.pid}.tmp`;
      try {
        await fs.writeFile(temporaryPath, JSON.stringify(store, null, 2), { mode: 0o600 });
        await fs.rename(temporaryPath, filePath);
      } catch (error) {
        await fs.rm(temporaryPath, { force: true });
        throw error;
      }
      return result;
    });
    writeQueue = operation.catch(() => undefined);
    return operation;
  }

  async function getItems(userId) {
    await writeQueue;
    const store = await readStore();
    if (!Object.prototype.hasOwnProperty.call(store, userId)) return {};
    if (!isRecord(store[userId])) throw new Error('Los datos de la cuenta tienen un formato inválido');
    return { ...store[userId] };
  }

  return {
    getItems,

    putItem(userId, key, value) {
      return updateStore((store) => {
        if (!Object.prototype.hasOwnProperty.call(store, userId)) store[userId] = {};
        if (!isRecord(store[userId])) throw new Error('Los datos de la cuenta tienen un formato inválido');
        store[userId][key] = value;
      });
    },

    compareAndSwap(userId, key, expected, value) {
      return updateStore((store) => {
        if (!isRecord(store[userId]) || store[userId][key] !== expected) return false;
        store[userId][key] = value;
        return true;
      });
    },

    removeItem(userId, key) {
      return updateStore((store) => {
        if (!Object.prototype.hasOwnProperty.call(store, userId)) return;
        if (!isRecord(store[userId])) throw new Error('Los datos de la cuenta tienen un formato inválido');
        delete store[userId][key];
      });
    },

    importItems(userId, items) {
      return updateStore((store) => {
        if (!Object.prototype.hasOwnProperty.call(store, userId)) store[userId] = {};
        if (!isRecord(store[userId])) throw new Error('Los datos de la cuenta tienen un formato inválido');
        const accountItems = store[userId];
        const importedKeys = [];
        const skippedKeys = [];
        for (const [key, value] of Object.entries(items)) {
          if (Object.prototype.hasOwnProperty.call(accountItems, key)) {
            skippedKeys.push(key);
          } else {
            accountItems[key] = value;
            importedKeys.push(key);
          }
        }
        return { items: { ...accountItems }, importedKeys, skippedKeys };
      });
    }
  };
}

function createPostgresAccountDataStore(database = pool) {
  return {
    async getItems(userId) {
      const { rows } = await database.query(
        'SELECT key, value FROM account_data WHERE user_id = $1',
        [userId]
      );
      return Object.fromEntries(rows.map(({ key, value }) => [key, value]));
    },

    async putItem(userId, key, value) {
      await database.query(
        `INSERT INTO account_data (user_id, key, value)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id, key) DO UPDATE SET value = EXCLUDED.value`,
        [userId, key, value]
      );
    },

    async compareAndSwap(userId, key, expected, value) {
      const { rowCount } = await database.query(
        'UPDATE account_data SET value = $4 WHERE user_id = $1 AND key = $2 AND value = $3',
        [userId, key, expected, value]
      );
      return rowCount === 1;
    },

    async removeItem(userId, key) {
      await database.query(
        'DELETE FROM account_data WHERE user_id = $1 AND key = $2',
        [userId, key]
      );
    },

    async importItems(userId, items) {
      const client = await database.connect();
      const importedKeys = [];
      const skippedKeys = [];
      try {
        await client.query('BEGIN');
        for (const [key, value] of Object.entries(items)) {
          const { rowCount } = await client.query(
            `INSERT INTO account_data (user_id, key, value)
             VALUES ($1, $2, $3)
             ON CONFLICT (user_id, key) DO NOTHING`,
            [userId, key, value]
          );
          (rowCount ? importedKeys : skippedKeys).push(key);
        }
        const { rows } = await client.query(
          'SELECT key, value FROM account_data WHERE user_id = $1',
          [userId]
        );
        await client.query('COMMIT');
        return {
          items: Object.fromEntries(rows.map(({ key, value }) => [key, value])),
          importedKeys,
          skippedKeys
        };
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    }
  };
}

const accountDataStore = isDatabaseConfigured
  ? createPostgresAccountDataStore()
  : createAccountDataStore();

module.exports = {
  accountDataStore,
  createAccountDataStore,
  createPostgresAccountDataStore,
  isAllowedStorageKey,
  isRecord,
  validateStorageValue,
  MAX_VALUE_BYTES
};
