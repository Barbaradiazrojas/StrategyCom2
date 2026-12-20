const fs = require('fs/promises');
const path = require('path');
const { businessPlanStore } = require('../utils/businessPlanStore');
const { isRecord, MAX_VALUE_BYTES } = require('../utils/accountDataStore');

const legacyStrategicDataPath = path.join(__dirname, '..', 'data', 'strategic-analysis.json');
const ANALYSES = {
  'problem-analysis': { section: 'problemAnalysis', root: true },
  'canvas-method': { section: 'canvasMethod' },
  'pestel-analysis': { section: 'pestelAnalysis' },
  'porter-forces': { section: 'porterForces' },
  benchmarking: { section: 'benchmarking' },
  'value-chain': { section: 'valueChain' },
  'swot-analysis': { section: 'swotAnalysis' },
  'critical-factors': { section: 'criticalFactors' },
  'competitive-advantage': { section: 'competitiveAdvantage' }
};

async function readLegacyProblemAnalysis(userId) {
  try {
    const data = JSON.parse(await fs.readFile(legacyStrategicDataPath, 'utf8'));
    return data[`${userId}_problem_analysis`] || null;
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

function analysisData(plan, analysisType) {
  const analysis = ANALYSES[analysisType];
  if (!analysis) return null;
  return analysis.root ? plan.problemAnalysis || null : plan.strategic?.[analysis.section] || null;
}

function validateAnalysisPayload(body, { planId } = {}) {
  if (!isRecord(body)) return { error: 'Los datos del análisis no tienen un formato válido' };
  const businessPlanId = planId || body.businessPlanId;
  if (typeof businessPlanId !== 'string' || !businessPlanId) {
    return { error: 'ID del plan de negocio es requerido' };
  }
  const analysis = { ...body };
  delete analysis.businessPlanId;
  if (Object.keys(analysis).length === 0) {
    return { error: 'Incluye los datos del análisis que deseas guardar' };
  }
  if (Buffer.byteLength(JSON.stringify(analysis), 'utf8') > MAX_VALUE_BYTES) {
    return { error: 'El análisis supera el tamaño máximo permitido' };
  }
  return { businessPlanId, analysis };
}

function createStrategicController(store = businessPlanStore) {
  return {
    async testEndpoint(req, res) {
      res.json({
        message: 'Strategic controller funcionando correctamente',
        timestamp: new Date().toISOString()
      });
    },

    async getAnalysis(req, res, next) {
      try {
        const { analysisType, businessPlanId } = req.params;
        if (!ANALYSES[analysisType]) {
          return res.status(404).json({ error: 'Tipo de análisis no encontrado' });
        }
        const plan = await store.get(req.user.id, businessPlanId);
        if (!plan) return res.status(404).json({ error: 'Plan no encontrado' });

        let data = analysisData(plan, analysisType);
        if (!data && analysisType === 'problem-analysis') {
          const legacyData = await readLegacyProblemAnalysis(req.user.id);
          if (legacyData) {
            data = { ...legacyData, businessPlanId };
            const updatedPlan = await store.update(req.user.id, businessPlanId, {
              problemAnalysis: data
            }, { expectedUpdatedAt: plan.updatedAt });
            data = updatedPlan.problemAnalysis;
          }
        }
        res.json(data);
      } catch (error) {
        next(error);
      }
    },

    async saveAnalysis(req, res, next) {
      try {
        const { analysisType } = req.params;
        if (!ANALYSES[analysisType]) {
          return res.status(404).json({ error: 'Tipo de análisis no encontrado' });
        }

        const pathPlanId = req.params.businessPlanId;
        if (pathPlanId && req.body?.businessPlanId
          && req.body.businessPlanId !== pathPlanId) {
          return res.status(422).json({ error: 'El plan indicado no coincide con la ruta' });
        }
        const validation = validateAnalysisPayload(req.body, { planId: pathPlanId });
        if (validation.error) return res.status(422).json({ error: validation.error });
        const { businessPlanId, analysis } = validation;
        const plan = await store.get(req.user.id, businessPlanId);
        if (!plan) return res.status(404).json({ error: 'Plan no encontrado' });

        const savedData = {
          businessPlanId,
          ...analysis,
          updatedAt: new Date().toISOString()
        };
        const definition = ANALYSES[analysisType];
        const updates = definition.root
          ? { problemAnalysis: savedData }
          : {
            strategic: {
              ...(plan.strategic || {}),
              [definition.section]: savedData
            }
          };
        const updatedPlan = await store.update(req.user.id, businessPlanId, updates, {
          expectedUpdatedAt: plan.updatedAt
        });
        if (!updatedPlan) return res.status(404).json({ error: 'Plan no encontrado' });
        res.status(201).json({
          message: 'Análisis guardado exitosamente',
          data: savedData
        });
      } catch (error) {
        next(error);
      }
    },

    async getProgress(req, res, next) {
      try {
        const { businessPlanId } = req.params;
        const plan = await store.get(req.user.id, businessPlanId);
        if (!plan) return res.status(404).json({ error: 'Plan no encontrado' });
        const progress = Object.fromEntries(
          Object.keys(ANALYSES).map((analysisType) => [
            analysisType,
            Boolean(analysisData(plan, analysisType))
          ])
        );
        res.json({ businessPlanId, progress });
      } catch (error) {
        next(error);
      }
    },

    async exportData(req, res, next) {
      try {
        const { businessPlanId } = req.params;
        const plan = await store.get(req.user.id, businessPlanId);
        if (!plan) return res.status(404).json({ error: 'Plan no encontrado' });
        res.json({
          businessPlanId,
          problemAnalysis: plan.problemAnalysis || null,
          strategic: plan.strategic || {}
        });
      } catch (error) {
        next(error);
      }
    },

    async importData(req, res, next) {
      try {
        const { businessPlanId } = req.params;
        const source = req.body?.data ?? req.body;
        if (!isRecord(source)) {
          return res.status(422).json({ error: 'Los datos a importar no tienen un formato válido' });
        }
        if (Object.keys(source).some((key) => (
          !['businessPlanId', 'problemAnalysis', 'strategic'].includes(key)
        ))) {
          return res.status(422).json({ error: 'Los datos importados contienen campos no permitidos' });
        }
        if (source.businessPlanId !== undefined && source.businessPlanId !== businessPlanId) {
          return res.status(422).json({ error: 'El plan indicado no coincide con la ruta' });
        }
        const plan = await store.get(req.user.id, businessPlanId);
        if (!plan) return res.status(404).json({ error: 'Plan no encontrado' });

        const updates = { strategic: { ...(plan.strategic || {}) } };
        if (source.problemAnalysis !== undefined) {
          if (!isRecord(source.problemAnalysis)) {
            return res.status(422).json({ error: 'El análisis del problema no es válido' });
          }
          updates.problemAnalysis = {
            businessPlanId,
            ...source.problemAnalysis,
            updatedAt: new Date().toISOString()
          };
        }
        if (source.strategic !== undefined) {
          if (!isRecord(source.strategic)) {
            return res.status(422).json({ error: 'Los análisis estratégicos no son válidos' });
          }
          updates.strategic = { ...updates.strategic, ...source.strategic };
        }

        const serialized = JSON.stringify({ ...plan, ...updates });
        if (Buffer.byteLength(serialized, 'utf8') > MAX_VALUE_BYTES) {
          return res.status(422).json({ error: 'Los datos importados superan el tamaño máximo permitido' });
        }
        const updatedPlan = await store.update(req.user.id, businessPlanId, updates);
        if (!updatedPlan) return res.status(404).json({ error: 'Plan no encontrado' });
        res.json({
          businessPlanId,
          problemAnalysis: updatedPlan.problemAnalysis || null,
          strategic: updatedPlan.strategic || {}
        });
      } catch (error) {
        next(error);
      }
    }
  };
}

const strategicController = createStrategicController();

module.exports = {
  strategicController,
  createStrategicController,
  ANALYSES
};
