const express = require('express');
const { loginUser, getCurrentUser } = require('../controllers/loginController');

const router = express.Router();

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/', loginUser);

// @route   GET /api/auth/me
// @desc    Get current user profile
// @access  Private
router.get('/me', getCurrentUser);

module.exports = router;
