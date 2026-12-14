const express = require('express');
const { requireAuth } = require('../controllers/authController');
const { accountDataController } = require('../controllers/accountDataController');

const router = express.Router();

router.use(requireAuth);
router.get('/', accountDataController.list);
router.put('/:key', accountDataController.put);
router.delete('/:key', accountDataController.remove);
router.post('/import-legacy', accountDataController.importLegacy);

module.exports = router;
