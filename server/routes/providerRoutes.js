const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const Task = require('../models/TaskModel');
const User = require('../models/UserModel');
const Review = require('../models/ReviewModel');
const Booking = require('../models/BookingModel');

const router = express.Router();

// All routes require provider authentication
router.use(authenticateToken);
router.use((req, res, next) => {
  const allowedRoles = ['provider', 'approved_provider'];
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Required role: provider or approved_provider'
    });
  }
  next();
});

// @route   GET /api/provider/statistics
// @desc    Get provider's dashboard statistics
// @access  Private (Provider only)
router.get('/statistics', async (req, res) => {
  try {
    const userId = req.user.id;

    // Get task statistics
    const [
      totalTasks,
      completedTasks,
      activeTasks,
      reviews,
      earnings
    ] = await Promise.all([
      Task.countDocuments({ provider: userId }),
      Task.countDocuments({ provider: userId, status: 'completed' }),
      Task.countDocuments({ provider: userId, status: { $in: ['in_progress', 'accepted'] } }),
      Review.find({ provider: userId }),
      Booking.find({ 
        provider: userId, 
        status: 'completed',
        paymentStatus: 'paid' 
      }).select('amount')
    ]);

    // Calculate average rating
    const averageRating = reviews.length > 0
      ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
      : '0.0';

    // Calculate total earnings
    const totalEarnings = earnings.reduce((sum, booking) => sum + (booking.amount || 0), 0);

    res.json({
      success: true,
      statistics: {
        totalTasks,
        completedTasks,
        activeTasks,
        averageRating,
        totalReviews: reviews.length,
        totalEarnings
      }
    });
  } catch (error) {
    console.error('Error fetching provider statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics'
    });
  }
});

// @route   GET /api/provider/tasks/available
// @desc    Get list of available tasks for providers
// @access  Private (Provider only)
router.get('/tasks/available', async (req, res) => {
  try {
    const { page = 1, limit = 10, category, region, city, urgency } = req.query;
    
    let query = {
      status: 'open',
      // Only show tasks in provider's categories
      category: { $in: req.user.categories }
    };

    // Apply location filters based on provider's service area
    if (req.user.location.region) {
      query['location.region'] = req.user.location.region;
    }
    if (req.user.location.city) {
      query['location.city'] = req.user.location.city;
    }

    // Apply additional filters
    if (category) query.category = category;
    if (region) query['location.region'] = region;
    if (city) query['location.city'] = city;
    if (urgency) query.urgency = urgency;

    const total = await Task.countDocuments(query);

    const tasks = await Task.find(query)
      .populate([
        { path: 'category', select: 'name description icon' },
        { path: 'client', select: 'name profilePictureUrl location ratings' }
      ])
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      success: true,
      tasks,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalTasks: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Get available tasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching available tasks'
    });
  }
});

module.exports = router;
