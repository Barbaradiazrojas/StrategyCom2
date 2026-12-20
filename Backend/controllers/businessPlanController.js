const {
  businessPlanStore
} = require('../utils/businessPlanStore');
const { isRecord, MAX_VALUE_BYTES } = require('../utils/accountDataStore');

const PLAN_FIELDS = new Set([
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
]);
const STRING_FIELDS = new Set([
  'name',
  'description',
  'status',
  'templateId',
  'companyName',
  'businessType'
]);
const OBJECT_FIELDS = new Set([
  'strategic',
  'marketing',
  'financial',
  'hr',
  'operations',
  'problemAnalysis',
  'metadata'
]);
const PLAN_ID_PATTERN = /^[A-Za-z0-9_-]{1,120}$/;

function validatePlanPayload(payload, { allowId = false, requireName = false } = {}) {
  if (!isRecord(payload)) return { error: 'El plan debe ser un objeto válido' };

  const allowedFields = new Set(PLAN_FIELDS);
  if (allowId) allowedFields.add('id');
  if (Object.keys(payload).some((field) => !allowedFields.has(field))) {
    return { error: 'El plan contiene campos no permitidos' };
  }

  if (allowId && payload.id !== undefined
    && (typeof payload.id !== 'string' || !PLAN_ID_PATTERN.test(payload.id))) {
    return { error: 'El identificador del plan no es válido' };
  }

  if (requireName && payload.name === undefined) {
    return { error: 'El nombre del plan es obligatorio' };
  }

  for (const [field, value] of Object.entries(payload)) {
    if (STRING_FIELDS.has(field)
      && (typeof value !== 'string' || value.length > (field === 'description' ? 2000 : 120))) {
      return { error: `El campo ${field} no es válido` };
    }
    if (field === 'name' && !value.trim()) return { error: 'El nombre del plan no puede estar vacío' };
    if (OBJECT_FIELDS.has(field) && !isRecord(value)) {
      return { error: `El campo ${field} debe ser un objeto` };
    }
  }

  let serialized;
  try {
    serialized = JSON.stringify(payload);
  } catch {
    return { error: 'El plan no se puede serializar' };
  }
  if (Buffer.byteLength(serialized, 'utf8') > MAX_VALUE_BYTES) {
    return { error: 'El plan supera el tamaño máximo permitido' };
  }

  return { value: payload };
}

function createBusinessPlanController(store = businessPlanStore) {
  return {
    async list(req, res, next) {
      try {
        res.json(await store.list(req.user.id));
      } catch (error) {
        next(error);
      }
    },

    async get(req, res, next) {
      try {
        const plan = await store.get(req.user.id, req.params.id);
        if (!plan) return res.status(404).json({ error: 'Plan no encontrado' });
        res.json(plan);
      } catch (error) {
        next(error);
      }
    },

    async create(req, res, next) {
      try {
        const validation = validatePlanPayload(req.body, { allowId: true });
        if (validation.error) return res.status(422).json({ error: validation.error });

        const planData = {
          ...validation.value,
          name: validation.value.name?.trim() || 'Mi plan estratégico',
          status: validation.value.status?.trim() || 'draft'
        };
        const plan = await store.create(req.user.id, planData);
        res.status(201).json(plan);
      } catch (error) {
        next(error);
      }
    },

    async update(req, res, next) {
      try {
        if (!isRecord(req.body)) return res.status(422).json({ error: 'El plan debe ser un objeto válido' });
        const { expectedUpdatedAt, ...payload } = req.body;
        if (expectedUpdatedAt !== undefined && typeof expectedUpdatedAt !== 'string') {
          return res.status(422).json({ error: 'La versión del plan no es válida' });
        }
        const validation = validatePlanPayload(payload);
        if (validation.error) return res.status(422).json({ error: validation.error });

        const updates = { ...validation.value };
        if (updates.name !== undefined) updates.name = updates.name.trim();
        if (updates.status !== undefined) updates.status = updates.status.trim();
        const plan = await store.update(req.user.id, req.params.id, updates, { expectedUpdatedAt });
        if (!plan) return res.status(404).json({ error: 'Plan no encontrado' });
        res.json(plan);
      } catch (error) {
        next(error);
      }
    },

    async remove(req, res, next) {
      try {
        const removed = await store.remove(req.user.id, req.params.id);
        if (!removed) return res.status(404).json({ error: 'Plan no encontrado' });
        res.status(204).end();
      } catch (error) {
        next(error);
      }
    }
  };
}

const businessPlanController = createBusinessPlanController();

module.exports = {
  businessPlanController,
  createBusinessPlanController,
  validatePlanPayload
};
