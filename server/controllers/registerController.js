const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/UserModel');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    console.log('📝 Registration attempt:', { email: req.body.email, role: req.body.role });
    
    const { 
      name, 
      email, 
      password, 
      role, 
      phone,
      idDocumentType, 
      idDocumentUrl, 
      profilePictureUrl, 
      location, 
      categories, 
      certificates,
      bio
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('⚠️ User already exists:', email);
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Validate required fields
    if (!name || !email || !password || !location || !idDocumentType || !idDocumentUrl) {
      console.log('❌ Missing required fields');
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields including ID document'
      });
    }

    // Validate location structure
    if (!location.region || !location.city || !location.quarter) {
      console.log('❌ Incomplete location:', location);
      return res.status(400).json({
        success: false,
        message: 'Please provide complete location information (region, city, quarter)'
      });
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user object
    const defaultRole = role || 'client';
    const userData = {
      name,
      email,
      password: hashedPassword,
      phone,
      role: defaultRole,
      roles: ['client'], // Everyone starts with client role
      location,
      idDocumentType,
      idDocumentUrl,
      profilePictureUrl
    };

    // Add provider role if user is registering as provider
    if (defaultRole === 'provider') {
      userData.roles.push('provider');
    }

    // Add provider-specific fields if role is provider
    if (role === 'provider') {
      userData.categories = categories || [];
      userData.status = 'verification_pending'; // Providers need admin approval
      userData.certificates = certificates || [];
      userData.bio = bio;
    }

    // Create new user
    console.log('💾 Creating user with data:', userData);
    const user = new User(userData);
    await user.save();

    console.log('✅ User created successfully:', user._id);

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user._id,
        email: user.email,
        role: user.role 
      },
      process.env.JWT_SECRET || 'fallback_secret_key',
      { expiresIn: '7d' }
    );

    // Return success response (exclude password)
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      verificationStatus: user.verificationStatus,
      location: user.location,
      ratings: user.ratings,
      createdAt: user.createdAt
    };

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: userResponse
    });

  } catch (error) {
    console.error('Registration error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed: ' + validationErrors.join(', ')
      });
    }
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
};

module.exports = {
  registerUser
};
