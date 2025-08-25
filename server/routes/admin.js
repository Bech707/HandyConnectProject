const express = require('express');
const Category = require('../models/CategoryModel');
const User = require('../models/UserModel');
const Task = require('../models/TaskModel');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticateToken);
router.use(authorizeRoles('admin'));

// @route   GET /api/admin/clients
// @desc    Get all clients (Admin only)
// @access  Private (Admin)
router.get('/clients', async (req, res) => {
  try {
    const clients = await User.find({ role: 'client' })
      .select('-password')
      .sort({ createdAt: -1 });

    const clientsData = clients.map(client => client.toObject());

    res.json({
      success: true,
      clients: clientsData
    });
  } catch (error) {
    console.error('Get clients error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching clients'
    });
  }
});

// @route   PUT /api/admin/clients/:id/status
// @desc    Update client status (Admin only)
// @access  Private (Admin)
router.put('/clients/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const client = await User.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    if (client.role !== 'client') {
      return res.status(400).json({
        success: false,
        message: 'User is not a client'
      });
    }

    client.status = status;
    await client.save();

    res.json({
      success: true,
      message: 'Client status updated successfully',
      client: {
        _id: client._id,
        name: client.name,
        email: client.email,
        status: client.status
      }
    });
  } catch (error) {
    console.error('Update client status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating client status'
    });
  }
});

// @route   GET /api/admin/providers
// @desc    Get all service providers (Admin only)
// @access  Private (Admin)
router.get('/providers', async (req, res) => {
  try {
    const providers = await User.find({ role: 'provider' })
      .select('-password')
      .populate('categories', 'name description icon')
      .sort({ createdAt: -1 });

    // Convert to plain objects and ensure we send the right data
    const providersWithCategories = providers.map(provider => {
      const providerObj = provider.toObject();
      
      // Debug logging
      console.log('Raw provider data:', {
        id: providerObj._id,
        name: providerObj.name,
        profilePicture: providerObj.profilePicture,
        profilePictureUrl: providerObj.profilePictureUrl // Check old field name
      });

      // Handle profile picture path - check both possible field names
      const pictureField = providerObj.profilePicture || providerObj.profilePictureUrl;
      if (pictureField && !pictureField.startsWith('http')) {
        providerObj.profilePicture = `uploads/${pictureField}`;
      }
      
      console.log('Processed provider data:', { 
        id: providerObj._id,
        name: providerObj.name,
        profilePicture: providerObj.profilePicture
      });
      if (providerObj.categories) {
        providerObj.categories = providerObj.categories.map(cat => ({
          _id: cat._id.toString(),
          name: cat.name,
          description: cat.description,
          icon: cat.icon
        }));
      }
      console.log('Provider categories after mapping:', providerObj.categories);
      return providerObj;
    });

    res.json({
      success: true,
      providers: providersWithCategories
    });
  } catch (error) {
    console.error('Get providers error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching providers'
    });
  }
});

// @route   PUT /api/admin/providers/:id/status
// @desc    Update provider status (Admin only)
// @access  Private (Admin)
router.put('/providers/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const provider = await User.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'Provider not found'
      });
    }

    if (provider.role !== 'provider') {
      return res.status(400).json({
        success: false,
        message: 'User is not a service provider'
      });
    }

    provider.status = status;
    await provider.save();

    res.json({
      success: true,
      message: 'Provider status updated successfully',
      provider: {
        _id: provider._id,
        name: provider.name,
        email: provider.email,
        status: provider.status
      }
    });
  } catch (error) {
    console.error('Update provider status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating provider status'
    });
  }
});

// @route   POST /api/admin/categories
// @desc    Create a new category (Admin only)
// @access  Private (Admin)
router.post('/categories', async (req, res) => {
  try {
    const { name, description, icon } = req.body;

    // Validate required fields
    if (!name || !description) {
      return res.status(400).json({
        success: false,
        message: 'Please provide category name and description'
      });
    }

    // Check if category already exists
    const existingCategory = await Category.findOne({ 
      name: { $regex: new RegExp(`^${name}$`, 'i') } // Case-insensitive check
    });

    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: 'Category with this name already exists'
      });
    }

    // Create new category
    const newCategory = new Category({
      name: name.trim(),
      description: description.trim(),
      icon: icon || '',
      createdBy: req.user._id
    });

    await newCategory.save();

    // Populate createdBy field for response
    await newCategory.populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      category: newCategory
    });

  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating category'
    });
  }
});

// @route   GET /api/admin/categories
// @desc    Get all categories (Admin view with inactive ones)
// @access  Private (Admin)
router.get('/categories', async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', status = 'all' } = req.query;

    // Build query
    let query = {};
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (status !== 'all') {
      query.isActive = status === 'active';
    }

    // Get total count for pagination
    const total = await Category.countDocuments(query);

    // Get categories with pagination
    const categories = await Category.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      success: true,
      categories,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalCategories: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching categories'
    });
  }
});

// @route   PUT /api/admin/categories/:id
// @desc    Update a category
// @access  Private (Admin)
router.put('/categories/:id', async (req, res) => {
  try {
    const { name, description, icon, isActive } = req.body;
    const categoryId = req.params.id;

    // Find category
    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Check if new name conflicts with existing category (if name is being changed)
    if (name && name !== category.name) {
      const existingCategory = await Category.findOne({ 
        name: { $regex: new RegExp(`^${name}$`, 'i') },
        _id: { $ne: categoryId }
      });

      if (existingCategory) {
        return res.status(400).json({
          success: false,
          message: 'Category with this name already exists'
        });
      }
    }

    // Update fields
    if (name) category.name = name.trim();
    if (description) category.description = description.trim();
    if (icon !== undefined) category.icon = icon;
    if (isActive !== undefined) category.isActive = isActive;

    await category.save();
    await category.populate('createdBy', 'name email');

    res.json({
      success: true,
      message: 'Category updated successfully',
      category
    });

  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating category'
    });
  }
});

// @route   DELETE /api/admin/categories/:id
// @desc    Deactivate a category (soft delete)
// @access  Private (Admin)
router.delete('/categories/:id', async (req, res) => {
  try {
    const categoryId = req.params.id;

    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Check if category is being used by any providers
    const providersUsingCategory = await User.countDocuments({
      role: 'provider',
      categories: categoryId
    });

    if (providersUsingCategory > 0) {
      // Soft delete - just deactivate
      category.isActive = false;
      await category.save();

      return res.json({
        success: true,
        message: `Category deactivated. ${providersUsingCategory} providers were using this category.`,
        category
      });
    } else {
      // Hard delete if no providers are using it
      await Category.findByIdAndDelete(categoryId);

      res.json({
        success: true,
        message: 'Category deleted successfully'
      });
    }

  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting category'
    });
  }
});

// @route   GET /api/admin/categories/:id/providers
// @desc    Get providers using a specific category
// @access  Private (Admin)
router.get('/categories/:id/providers', async (req, res) => {
  try {
    const categoryId = req.params.id;

    // Check if category exists
    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Find providers using this category
    const providers = await User.find({
      role: 'provider',
      categories: categoryId
    }).select('name email location status ratings createdAt');

    res.json({
      success: true,
      category: {
        _id: category._id,
        name: category.name,
        description: category.description
      },
      providers,
      totalProviders: providers.length
    });

  } catch (error) {
    console.error('Get category providers error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching category providers'
    });
  }
});

// @route   GET /api/admin/statistics
// @desc    Get admin dashboard statistics
// @access  Private (Admin)
router.get('/statistics', async (req, res) => {
  try {
    // Get basic counts
    let totalProviders = 0;
    let totalClients = 0;
    let totalTasks = 0;
    let totalCategories = 0;
    let pendingProviders = 0;
    let completedTasks = 0;

    try {
      [
        totalProviders,
        totalClients,
        totalTasks,
        totalCategories,
        pendingProviders,
        completedTasks
      ] = await Promise.all([
        User.countDocuments({ role: 'provider' }),
        User.countDocuments({ role: 'client' }),
        Task.countDocuments(),
        Category.countDocuments({ isActive: true }),
        User.countDocuments({ role: 'provider', status: 'verification_pending' }),
        Task.countDocuments({ status: 'completed' })
      ]);
    } catch (countError) {
      console.error('Error counting documents:', countError);
    }

    // Get recent tasks with error handling for each population
    let recentTasks = [];
    try {
      recentTasks = await Task.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('client', 'name')
        .populate('provider', 'name')
        .populate('category', 'name')
        .lean();
    } catch (tasksError) {
      console.error('Error fetching recent tasks:', tasksError);
    }

    const formattedTasks = recentTasks.map(task => ({
      _id: task._id.toString(),
      title: task.title || 'Untitled Task',
      status: task.status || 'unknown',
      category: task.category ? task.category.name : 'Uncategorized',
      client: task.client ? task.client.name : 'Deleted User',
      provider: task.provider ? task.provider.name : 'Not Assigned',
      createdAt: task.createdAt
    }));

    res.json({
      success: true,
      statistics: {
        totalProviders,
        totalClients,
        totalTasks,
        totalCategories,
        pendingProviders,
        completedTasks,
        taskCompletionRate: totalTasks ? (completedTasks / totalTasks * 100).toFixed(1) : 0,
        recentTasks: formattedTasks
      }
    });
  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/admin/tasks
// @desc    Get all tasks for admin
// @access  Private (Admin)
router.get('/tasks', async (req, res) => {
  try {
    // Add pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get total count for pagination
    const totalTasks = await Task.countDocuments();

    // Fetch tasks with error handling for population
    let tasks = [];
    try {
      tasks = await Task.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('client', 'name email')
        .populate('provider', 'name email')
        .populate('category', 'name icon')
        .lean();
    } catch (fetchError) {
      console.error('Error fetching tasks:', fetchError);
      return res.status(500).json({
        success: false,
        message: 'Error fetching tasks',
        error: process.env.NODE_ENV === 'development' ? fetchError.message : undefined
      });
    }

    // Format tasks with safe access to nested properties
    const formattedTasks = tasks.map(task => ({
      _id: task._id.toString(),
      title: task.title || 'Untitled Task',
      description: task.description || '',
      status: task.status || 'pending',
      budget: task.budget || 0,
      location: task.location || {},
      category: task.category ? {
        _id: task.category._id.toString(),
        name: task.category.name,
        icon: task.category.icon
      } : null,
      client: task.client ? {
        _id: task.client._id.toString(),
        name: task.client.name,
        email: task.client.email
      } : null,
      provider: task.provider ? {
        _id: task.provider._id.toString(),
        name: task.provider.name,
        email: task.provider.email
      } : null,
      createdAt: task.createdAt,
      scheduledDate: task.scheduledDate,
      updatedAt: task.updatedAt
    }));

    res.json({
      success: true,
      tasks: formattedTasks,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalTasks / limit),
        totalTasks,
        hasNextPage: skip + limit < totalTasks,
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching tasks',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;
