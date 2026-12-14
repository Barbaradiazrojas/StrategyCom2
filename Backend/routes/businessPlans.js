const express = require('express');
const { businessPlanController } = require('../controllers/businessPlanController');
const { requireAuth } = require('../controllers/authController');

const router = express.Router();

router.use(requireAuth);
router.get('/', businessPlanController.list);
router.post('/', businessPlanController.create);
router.get('/:id', businessPlanController.get);
router.put('/:id', businessPlanController.update);
router.delete('/:id', businessPlanController.remove);

module.exports = router;
