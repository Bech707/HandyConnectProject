const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const User = require('../models/UserModel');
const router = express.Router();

// @route   PUT /api/roles/switch
// @desc    Switch user's active role
// @access  Private
router.put('/switch', authenticateToken, async (req, res) => {
  try {
    const { role } = req.body;
    
    // Get the full user document from the database
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Handle special case for provider roles
    if (role === 'provider' || role === 'approved_provider') {
      // Check if user is a provider at all
      if (!user.roles || !user.roles.includes('provider')) {
        return res.status(403).json({
          success: false,
          message: 'User does not have provider role'
        });
      }

      // Set the correct provider role based on approval status
      const finalRole = user.status === 'approved' ? 'approved_provider' : 'provider';
      user.currentRole = finalRole;
    } else if (!user.roles || !user.roles.includes(role)) {
      // For non-provider roles, check if user has the role
      return res.status(403).json({
        success: false,
        message: 'User does not have permission for this role'
      });
    } else {
      user.currentRole = role;
    }

    await user.save();

    // Prepare the response
    const userResponse = {
      _id: user._id,
      firstName: user.name.split(' ')[0],
      lastName: user.name.split(' ').slice(1).join(' ') || '',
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
      message: 'Role switched successfully',
      user: userResponse
    });
  } catch (error) {
    console.error('Role switch error:', error);
    res.status(500).json({
      success: false,
      message: 'Error switching role'
    });
  }
});

module.exports = router;
