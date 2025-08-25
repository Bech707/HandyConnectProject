const express = require('express');
const User = require('../models/UserModel');
const Category = require('../models/CategoryModel');
const Review = require('../models/ReviewModel');
const Task = require('../models/TaskModel');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// @route   GET /api/provider/statistics
// @desc    Get provider's statistics
// @access  Private (Provider only)
router.get('/statistics', async (req, res) => {
  try {
    const userId = req.user.id;

    // Verify user is a provider
    const user = await User.findById(userId);
    if (!user || !['provider', 'approved_provider'].includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Required role: provider,approved_provider'
      });
    }

    // Get provider's tasks statistics
    const tasksCount = await Task.countDocuments({ provider: userId });
    const completedTasksCount = await Task.countDocuments({ 
      provider: userId, 
      status: 'completed' 
    });
    const activeTasksCount = await Task.countDocuments({
      provider: userId,
      status: { $in: ['in_progress', 'accepted'] }
    });

    // Get earnings statistics
    const completedTasks = await Task.find({
      provider: userId,
      status: 'completed'
    });
    const totalEarnings = completedTasks.reduce((total, task) => total + (task.budget || 0), 0);

    // Get rating statistics
    const reviews = await Review.find({ provider: userId });
    const averageRating = reviews.length > 0
      ? reviews.reduce((total, review) => total + review.rating, 0) / reviews.length
      : 0;

    res.json({
      success: true,
      statistics: {
        totalTasks: tasksCount,
        completedTasks: completedTasksCount,
        activeTasks: activeTasksCount,
        totalEarnings,
        averageRating: averageRating.toFixed(1),
        totalReviews: reviews.length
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

// @route   GET /api/providers
// @desc    Browse and search providers
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 12, 
      category, 
      region, 
      city, 
      search, 
      minRating = 0,
      sortBy = 'ratings' 
    } = req.query;

    // Build query for approved providers only
    let query = { 
      role: 'provider', 
      status: 'approved' 
    };

    // Filter by category
    if (category) {
      query.categories = category;
    }

    // Filter by location
    if (region) {
      query['location.region'] = region;
    }
    if (city) {
      query['location.city'] = city;
    }

    // Filter by minimum rating
    if (minRating > 0) {
      query['ratings.average'] = { $gte: parseFloat(minRating) };
    }

    // Search by name or bio
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } }
      ];
    }

    // Build sort criteria
    let sortCriteria = {};
    switch (sortBy) {
      case 'ratings':
        sortCriteria = { 'ratings.average': -1, 'ratings.count': -1 };
        break;
      case 'newest':
        sortCriteria = { createdAt: -1 };
        break;
      case 'name':
        sortCriteria = { name: 1 };
        break;
      default:
        sortCriteria = { 'ratings.average': -1 };
    }

    // Get total count for pagination
    const total = await User.countDocuments(query);

    // Get providers with pagination
    const providers = await User.find(query)
      .select('-password -favorites')
      .populate('categories', 'name description icon')
      .sort(sortCriteria)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      success: true,
      providers,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalProviders: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Get providers error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching providers'
    });
  }
});

// @route   GET /api/providers/:id
// @desc    Get single provider profile with reviews
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const provider = await User.findOne({
      _id: req.params.id,
      role: 'provider',
      status: 'approved'
    })
    .select('-password -favorites')
    .populate('categories', 'name description icon');

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'Provider not found'
      });
    }

    // Get recent reviews
    const reviews = await Review.find({
      reviewee: req.params.id,
      isVisible: true
    })
    .populate('reviewer', 'name profilePictureUrl')
    .populate('booking', 'title createdAt')
    .sort({ createdAt: -1 })
    .limit(10);

    res.json({
      success: true,
      provider,
      reviews
    });

  } catch (error) {
    console.error('Get provider error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching provider'
    });
  }
});

// @route   POST /api/providers/:id/favorite
// @desc    Add/remove provider from favorites (Client only)
// @access  Private (Client)
router.post('/:id/favorite', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'client') {
      return res.status(403).json({
        success: false,
        message: 'Only clients can favorite providers'
      });
    }

    const providerId = req.params.id;

    // Check if provider exists and is approved
    const provider = await User.findOne({
      _id: providerId,
      role: 'provider',
      status: 'approved'
    });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'Provider not found'
      });
    }

    const client = await User.findById(req.user._id);
    const isFavorited = client.favorites.includes(providerId);

    if (isFavorited) {
      // Remove from favorites
      client.favorites = client.favorites.filter(id => id.toString() !== providerId);
      await client.save();

      res.json({
        success: true,
        message: 'Provider removed from favorites',
        isFavorited: false
      });
    } else {
      // Add to favorites
      client.favorites.push(providerId);
      await client.save();

      res.json({
        success: true,
        message: 'Provider added to favorites',
        isFavorited: true
      });
    }

  } catch (error) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error toggling favorite'
    });
  }
});

// @route   GET /api/providers/favorites/my
// @desc    Get client's favorite providers
// @access  Private (Client)
router.get('/favorites/my', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'client') {
      return res.status(403).json({
        success: false,
        message: 'Only clients can view favorites'
      });
    }

    const client = await User.findById(req.user._id)
      .populate({
        path: 'favorites',
        select: '-password',
        populate: {
          path: 'categories',
          select: 'name description icon'
        }
      });

    res.json({
      success: true,
      favorites: client.favorites
    });

  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching favorites'
    });
  }
});

// @route   GET /api/providers/categories/available
// @desc    Get all active categories with provider counts
// @access  Public
router.get('/categories/available', async (req, res) => {
  try {
    const categories = await Category.aggregate([
      { $match: { isActive: true } },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: 'categories',
          as: 'providers'
        }
      },
      {
        $addFields: {
          providerCount: {
            $size: {
              $filter: {
                input: '$providers',
                cond: { 
                  $and: [
                    { $eq: ['$$this.role', 'provider'] },
                    { $eq: ['$$this.status', 'approved'] }
                  ]
                }
              }
            }
          }
        }
      },
      {
        $project: {
          name: 1,
          description: 1,
          icon: 1,
          providerCount: 1
        }
      },
      { $sort: { name: 1 } }
    ]);

    res.json({
      success: true,
      categories
    });

  } catch (error) {
    console.error('Get categories with counts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching categories'
    });
  }
});

module.exports = router;
