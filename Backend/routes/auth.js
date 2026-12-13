const express = require('express');
const { authController, requireAuth } = require('../controllers/authController');

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/verify', requireAuth, authController.verify);
router.post('/logout', requireAuth, authController.logout);

module.exports = router;
