const fs = require('fs/promises');
const path = require('path');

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
  'strategyCom_qualityControl',
  'strategyCom_logistics',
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

const accountDataStore = createAccountDataStore();

module.exports = {
  accountDataStore,
  createAccountDataStore,
  isAllowedStorageKey,
  isRecord,
  validateStorageValue,
  MAX_VALUE_BYTES
};
