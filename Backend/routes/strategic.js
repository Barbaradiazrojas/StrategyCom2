const express = require('express');
const { strategicController } = require('../controllers/strategicController');
const { requireAuth } = require('../controllers/authController');

const router = express.Router();

router.use(requireAuth);
router.get('/test', strategicController.testEndpoint);
router.get('/progress/:businessPlanId', strategicController.getProgress);
router.get('/export/:businessPlanId', strategicController.exportData);
router.post('/import/:businessPlanId', strategicController.importData);
router.get('/:analysisType/:businessPlanId', strategicController.getAnalysis);
router.post('/:analysisType', strategicController.saveAnalysis);
router.put('/:analysisType/:businessPlanId', strategicController.saveAnalysis);

module.exports = router;
