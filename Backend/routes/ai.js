const express = require('express');
const { aiController } = require('../controllers/aiController');
const { requireAuth } = require('../controllers/authController');

const router = express.Router();

router.use(requireAuth);
router.post('/analysis', aiController.generate);

module.exports = router;
