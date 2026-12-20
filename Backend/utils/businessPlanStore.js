const crypto = require('crypto');
const {
  accountDataStore,
  MAX_VALUE_BYTES
} = require('./accountDataStore');

const PLANS_KEY = 'strategyCom_businessPlans';
const PLAN_ID_PATTERN = /^[A-Za-z0-9_-]{1,120}$/;
const LEGACY_PLAN_FIELDS = [
  'name',
  'description',
  'status',
  'templateId',
  'companyName',
  'businessType',
  'strategic',
  'marketing',
  'financial',
  'hr',
  'operations',
  'problemAnalysis',
  'metadata'
];

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function parsePlans(serialized) {
  const plans = JSON.parse(serialized);
  if (!Array.isArray(plans) || plans.some((plan) => (
    !isRecord(plan)
      || typeof plan.id !== 'string'
      || typeof plan.name !== 'string'
  ))) {
    throw new Error('El almacenamiento de planes tiene un formato inválido');
  }
  return plans;
}

function normalizeLegacyPlan(value) {
  if (!isRecord(value)) {
    throw new Error('El plan anterior tiene un formato inválido');
  }

  const plan = Object.fromEntries(
    LEGACY_PLAN_FIELDS
      .filter((field) => Object.prototype.hasOwnProperty.call(value, field))
      .map((field) => [field, value[field]])
  );
  const now = new Date().toISOString();
  const id = typeof value.id === 'string' && PLAN_ID_PATTERN.test(value.id)
    ? value.id
    : crypto.randomUUID();

  return {
    ...plan,
    id,
    name: typeof plan.name === 'string' && plan.name.trim()
      ? plan.name.trim()
      : 'Mi plan estratégico',
    status: typeof plan.status === 'string' && plan.status.trim()
      ? plan.status.trim()
      : 'draft',
    createdAt: typeof value.createdAt === 'string' ? value.createdAt : now,
    updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : now
  };
}

function createBusinessPlanStore(storage = accountDataStore) {
  let operationQueue = Promise.resolve();

  function runExclusive(operation) {
    const result = operationQueue.then(operation);
    operationQueue = result.catch(() => undefined);
    return result;
  }

  async function loadPlans(userId) {
    const items = await storage.getItems(userId);
    if (Object.prototype.hasOwnProperty.call(items, PLANS_KEY)) {
      return parsePlans(items[PLANS_KEY]);
    }

    const legacyKey = `strategyCom_currentPlan:${userId}`;
    if (!Object.prototype.hasOwnProperty.call(items, legacyKey)) return [];

    const legacyPlan = normalizeLegacyPlan(JSON.parse(items[legacyKey]));
    await storage.putItem(userId, PLANS_KEY, JSON.stringify([legacyPlan]));
    return [legacyPlan];
  }

  async function savePlans(userId, plans) {
    const serialized = JSON.stringify(plans);
    if (Buffer.byteLength(serialized, 'utf8') > MAX_VALUE_BYTES) {
      const error = new Error('Los planes de negocio superan el tamaño máximo permitido');
      error.status = 413;
      throw error;
    }
    await storage.putItem(userId, PLANS_KEY, serialized);
  }

  return {
    list(userId) {
      return runExclusive(() => loadPlans(userId));
    },

    get(userId, id) {
      return runExclusive(async () => {
        const plans = await loadPlans(userId);
        return plans.find((plan) => plan.id === id) || null;
      });
    },

    create(userId, data) {
      return runExclusive(async () => {
        const plans = await loadPlans(userId);
        const id = data.id || crypto.randomUUID();
        if (plans.some((plan) => plan.id === id)) {
          const error = new Error('Ya existe un plan con ese identificador');
          error.status = 409;
          throw error;
        }

        const now = new Date().toISOString();
        const plan = {
          ...data,
          id,
          createdAt: now,
          updatedAt: now
        };
        plans.push(plan);
        await savePlans(userId, plans);
        return plan;
      });
    },

    update(userId, id, updates, { expectedUpdatedAt } = {}) {
      return runExclusive(async () => {
        await loadPlans(userId);
        const items = await storage.getItems(userId);
        const serialized = items[PLANS_KEY];
        const plans = serialized === undefined ? [] : parsePlans(serialized);
        const index = plans.findIndex((plan) => plan.id === id);
        if (index === -1) return null;

        if (expectedUpdatedAt !== undefined && plans[index].updatedAt !== expectedUpdatedAt) {
          const error = new Error('El plan cambió en otra pestaña. Recarga el plan antes de guardar.');
          error.status = 409;
          throw error;
        }
        const previousTime = Date.parse(plans[index].updatedAt);
        const updatedPlan = {
          ...plans[index],
          ...updates,
          id: plans[index].id,
          createdAt: plans[index].createdAt,
          updatedAt: new Date(Math.max(Date.now(), Number.isFinite(previousTime) ? previousTime + 1 : 0)).toISOString()
        };
        plans[index] = updatedPlan;
        const next = JSON.stringify(plans);
        if (Buffer.byteLength(next, 'utf8') > MAX_VALUE_BYTES) {
          const error = new Error('Los planes de negocio superan el tamaño máximo permitido');
          error.status = 413;
          throw error;
        }
        if (!await storage.compareAndSwap(userId, PLANS_KEY, serialized, next)) {
          const error = new Error('El plan cambió en otra pestaña. Recarga el plan antes de guardar.');
          error.status = 409;
          throw error;
        }
        return updatedPlan;
      });
    },

    remove(userId, id) {
      return runExclusive(async () => {
        const plans = await loadPlans(userId);
        const filteredPlans = plans.filter((plan) => plan.id !== id);
        if (filteredPlans.length === plans.length) return false;
        await savePlans(userId, filteredPlans);
        return true;
      });
    }
  };
}

const businessPlanStore = createBusinessPlanStore();

module.exports = {
  businessPlanStore,
  createBusinessPlanStore,
  isRecord,
  normalizeLegacyPlan,
  PLANS_KEY
};
