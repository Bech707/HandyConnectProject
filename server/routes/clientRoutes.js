const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const Task = require('../models/TaskModel');

const router = express.Router();

// All routes require client authentication
router.use(authenticateToken, authorizeRoles('client'));

// @route   GET /api/client/tasks
// @desc    Get list of tasks created by the client
// @access  Private (Client only)
router.get('/tasks', async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    let query = {
      client: req.user._id
    };

    // Apply status filter if provided
    if (status && status !== 'all') {
      query.status = status;
    }

    const total = await Task.countDocuments(query);

    const tasks = await Task.find(query)
      .populate([
        { path: 'category', select: 'name description icon' },
        { path: 'selectedProvider', select: 'name profilePictureUrl ratings' }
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
    console.error('Get client tasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching tasks'
    });
  }
});

// @route   GET /api/client/dashboard
// @desc    Get client dashboard statistics
// @access  Private (Client only)
router.get('/dashboard', async (req, res) => {
  try {
    const stats = await Task.aggregate([
      {
        $match: {
          client: req.user._id
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalBudget: {
            $sum: { $avg: ['$budgetRange.min', '$budgetRange.max'] }
          }
        }
      }
    ]);

    const statsMap = {
      open: 0,
      in_progress: 0,
      completed: 0,
      cancelled: 0,
      totalSpent: 0
    };

    stats.forEach(stat => {
      statsMap[stat._id] = stat.count;
      if (stat._id === 'completed') {
        statsMap.totalSpent += stat.totalBudget;
      }
    });

    res.json({
      success: true,
      statistics: statsMap
    });

  } catch (error) {
    console.error('Get client dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching dashboard statistics'
    });
  }
});

module.exports = router;
