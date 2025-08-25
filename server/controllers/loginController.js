const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/UserModel');

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Find user by email
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if user is approved
    if (user.status === 'rejected') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been rejected. Please contact support.'
      });
    }

    // Set default role as first available role if none is set
    if (!user.currentRole && user.roles.length > 0) {
      user.currentRole = user.roles[0];
      await user.save();
    }

    // Ensure user has roles array
    if (!user.roles || user.roles.length === 0) {
      user.roles = ['client'];
      if (user.role === 'provider' || user.role === 'approved_provider') {
        user.roles.push('provider');
      }
      if (user.role === 'admin') {
        user.roles.push('admin');
      }
      await user.save();
    }

    // Ensure currentRole is set
    if (!user.currentRole) {
      user.currentRole = user.roles[0];
      await user.save();
    }

    // Generate JWT token with roles and current role
    const token = jwt.sign(
      { 
        userId: user._id,
        email: user.email,
        roles: user.roles,
        currentRole: user.currentRole
      },
      process.env.JWT_SECRET || 'fallback_secret_key',
      { expiresIn: '7d' }
    );

    // Return success response with token and user data
    return res.json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        roles: user.roles,
        currentRole: user.currentRole,
        status: user.status,
        phone: user.phone
      }
    });

    // Old code to be removed
    if (!user.roles) {
      user.roles = ['client'];
      if (user.role === 'provider' || user.role === 'approved_provider') {
        user.roles.push('provider');
      }
      if (user.role === 'admin') {
        user.roles.push('admin');
      }
      await user.save();
    }

    const userResponse = {
      _id: user._id,
      firstName: user.name.split(' ')[0], // Extract first name from full name
      lastName: user.name.split(' ').slice(1).join(' ') || '', // Extract last name
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      roles: user.roles,
      status: user.status,
      location: user.location,
      ratings: user.ratings,
      createdAt: user.createdAt
    };

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: userResponse
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getCurrentUser = async (req, res) => {
  try {
    // Use the authenticated user from the middleware
    if (!req.user?.userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const user = await User.findById(req.user.userId).select('-password');
    console.log('Found user:', user); // Debug log

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Return user data
    res.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        roles: user.roles || ['client'],
        currentRole: user.currentRole || 'client',
        status: user.status,
        location: user.location,
        ratings: user.ratings,
        createdAt: user.createdAt,
        phone: user.phone
      }
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
};

module.exports = {
  loginUser,
  getCurrentUser
};
