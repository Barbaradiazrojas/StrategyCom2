const express = require('express');
const { authController, requireAuth } = require('../controllers/authController');
const { createAuthRateLimit } = require('../middleware/authRateLimit');

const router = express.Router();

router.post('/register', createAuthRateLimit({ limit: 5, windowMs: 60 * 60 * 1000, keyPrefix: 'register' }), authController.register);
router.post('/login', createAuthRateLimit(), authController.login);
router.get('/verify', requireAuth, authController.verify);
router.post('/logout', requireAuth, authController.logout);

module.exports = router;
