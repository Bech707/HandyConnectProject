const Category = require('../models/CategoryModel');

// @desc    Get all active categories for dropdown
// @route   GET /api/auth/categories
// @access  Public
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true })
      .select('_id name description icon')
      .sort({ name: 1 });

    res.json({
      success: true,
      categories
    });

  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching categories'
    });
  }
};

module.exports = {
  getCategories
};
