// Backend/controllers/strategicController.js
const { body, validationResult } = require('express-validator');
const fs = require('fs/promises');
const path = require('path');

const strategicDataPath = path.join(__dirname, '..', 'data', 'strategic-analysis.json');
let writeQueue = Promise.resolve();

async function readStrategicData() {
  try {
    return JSON.parse(await fs.readFile(strategicDataPath, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return {};
    throw error;
  }
}

function updateStrategicData(update) {
  const operation = writeQueue.then(async () => {
    const data = await readStrategicData();
    const result = update(data);
    await fs.mkdir(path.dirname(strategicDataPath), { recursive: true });
    await fs.writeFile(strategicDataPath, JSON.stringify(data, null, 2), { mode: 0o600 });
    return result;
  });
  writeQueue = operation.catch(() => undefined);
  return operation;
}

// Validation middleware functions
const validateProblemAnalysis = [
  body('businessPlanId')
    .notEmpty()
    .withMessage('ID del plan de negocio es requerido'),
];

const strategicController = {
  async getProblemAnalysis(req, res) {
    try {
      const strategicData = await readStrategicData();
      const problemAnalysis = strategicData[`${req.user.id}_problem_analysis`];
      res.json(problemAnalysis || null);
    } catch (error) {
      console.error('Error getting problem analysis:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  async saveProblemAnalysis(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(422).json({
          error: 'Datos invalidos',
          details: errors.array()
        });
      }

      const { ...analysisData } = req.body;
      const businessPlanId = req.user.id;
      const key = `${req.user.id}_problem_analysis`;
      const savedData = {
        businessPlanId,
        ...analysisData,
        updatedAt: new Date().toISOString()
      };
      await updateStrategicData((data) => {
        data[key] = savedData;
      });
      res.status(201).json({
        message: 'Análisis guardado exitosamente',
        data: savedData
      });
    } catch (error) {
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  },

  async testEndpoint(req, res) {
    res.json({
      message: 'Strategic controller funcionando correctamente',
      timestamp: new Date().toISOString()
    });
  }
};

module.exports = { strategicController, validateProblemAnalysis };
