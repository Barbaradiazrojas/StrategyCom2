const express = require('express');
const { authController, requireAuth } = require('../controllers/authController');

const router = express.Router();

router.use(requireAuth);
router.get('/', (req, res) => res.json({ user: req.user }));
router.get('/me', (req, res) => res.json({ user: req.user }));
router.put('/me', authController.updateProfile);
router.patch('/me', authController.updateProfile);

module.exports = router;
