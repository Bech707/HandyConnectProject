const express = require('express');
const { loginUser, getCurrentUser } = require('../controllers/loginController');
const { registerUser } = require('../controllers/registerController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.post('/login', loginUser);
router.post('/register', registerUser);

// Protected routes
router.get('/me', authenticateToken, getCurrentUser);

module.exports = router;
