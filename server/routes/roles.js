const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { authenticateToken } = require('../middleware/auth');
const User = require('../models/UserModel');

// @route   PUT /api/roles/switch
// @desc    Switch user role
// @access  Private
router.put('/switch', authenticateToken, async (req, res) => {
  try {
    const { role } = req.body;

    if (!role || !['client', 'provider'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role specified'
      });
    }

    // Get user from database to ensure we have current roles
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify user has the requested role
    if (!user.roles.includes(role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to switch to this role'
      });
    }

    // Update user's current role
    user.currentRole = role;
    await user.save();

    // Generate new JWT token with updated role
    const token = jwt.sign(
      { 
        userId: user._id,
        email: user.email,
        roles: user.roles,
        currentRole: role
      },
      process.env.JWT_SECRET || 'fallback_secret_key',
      { expiresIn: '7d' }
    );

    // Return updated user info
    const userResponse = {
      _id: user._id,
      firstName: user.name.split(' ')[0],
      lastName: user.name.split(' ').slice(1).join(' ') || '',
      name: user.name,
      email: user.email,
      phone: user.phone,
      roles: user.roles,
      currentRole: user.currentRole,
      status: user.status,
      location: user.location,
      ratings: user.ratings,
      createdAt: user.createdAt
    };

    return res.json({
      success: true,
      message: 'Role switched successfully',
      token,
      user: userResponse
    });
  } catch (error) {
    console.error('Error switching role:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during role switch'
    });
  }
      
});

module.exports = router;
