const jwt = require('jsonwebtoken');
const User = require('../models/UserModel');

// Middleware to verify JWT token
const authenticateToken = async (req, res, next) => {
  try {
    // Check for Authorization header
    const authHeader = req.header('Authorization');
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No authorization header.'
      });
    }

    // Check Bearer token format
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Invalid authorization format. Must be Bearer token.'
      });
    }

    const token = authHeader.substring(7);
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }
    
    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key');
      
      if (!decoded || !decoded.userId) {
        return res.status(401).json({
          success: false,
          message: 'Invalid token format. Missing user ID.'
        });
      }

      // Get user from database to ensure we have current info
      const user = await User.findById(decoded.userId).select('-password');
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User not found.'
        });
      }

      req.user = {
        userId: user._id,
        email: user.email,
        roles: user.roles,
        currentRole: user.currentRole || user.roles[0] // Default to first role if none set
      };

      next();
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token.'
      });
    }

  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid token.'
    });
  }
};

// Middleware to check user roles
const authorizeRoles = (allowedRoles) => {
  // Convert single role to array
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      });
    }

    if (!roles.includes(req.user.currentRole)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(',')}`
      });
    }

    next();
  };
};

// Middleware to check if user is approved
const requireApproval = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (req.user.status !== 'approved') {
    return res.status(403).json({
      success: false,
      message: 'Account approval required to access this resource.'
    });
  }

  next();
};

module.exports = {
  authenticateToken,
  authorizeRoles,
  requireApproval
};
