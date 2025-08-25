const express = require('express');
const { getCategories } = require('../controllers/categoriesController');

const router = express.Router();

// @route   GET /api/categories
// @desc    Get all active categories for dropdown
// @access  Public
router.get('/', getCategories);

module.exports = router;
