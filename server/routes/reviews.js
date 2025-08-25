const express = require('express');
const Review = require('../models/ReviewModel');
const Booking = require('../models/BookingModel');
const User = require('../models/UserModel');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// @route   POST /api/reviews
// @desc    Create a review (only after successful transaction)
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { bookingId, rating, review, revieweeId } = req.body;

    // Validate required fields
    if (!bookingId || !rating || !review || !revieweeId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Validate rating
    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    // Find the booking
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if booking is completed
    if (booking.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'You can only review completed bookings'
      });
    }

    // Check if user is part of this booking
    const isClient = booking.client.toString() === req.user._id.toString();
    const isProvider = booking.provider.toString() === req.user._id.toString();

    if (!isClient && !isProvider) {
      return res.status(403).json({
        success: false,
        message: 'You can only review bookings you were part of'
      });
    }

    // Validate reviewee
    const expectedRevieweeId = isClient ? booking.provider.toString() : booking.client.toString();
    if (revieweeId !== expectedRevieweeId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid reviewee for this booking'
      });
    }

    // Check if review already exists
    const existingReview = await Review.findOne({
      booking: bookingId,
      reviewer: req.user._id
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this booking'
      });
    }

    // Determine review type
    const reviewType = isClient ? 'client_to_provider' : 'provider_to_client';

    // Create new review
    const newReview = new Review({
      booking: bookingId,
      reviewer: req.user._id,
      reviewee: revieweeId,
      rating,
      review: review.trim(),
      reviewType
    });

    await newReview.save();

    // Update reviewee's rating
    await updateUserRating(revieweeId, rating);

    // Update booking with rating
    if (isClient) {
      booking.ratings.clientRating = {
        score: rating,
        review: review.trim(),
        ratedAt: new Date()
      };
    } else {
      booking.ratings.providerRating = {
        score: rating,
        review: review.trim(),
        ratedAt: new Date()
      };
    }
    await booking.save();

    // Populate review for response
    await newReview.populate([
      { path: 'reviewer', select: 'name profilePictureUrl' },
      { path: 'reviewee', select: 'name profilePictureUrl' },
      { path: 'booking', select: 'title category', populate: { path: 'category', select: 'name' } }
    ]);

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      review: newReview
    });

  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating review'
    });
  }
});

// @route   GET /api/reviews/my
// @desc    Get user's reviews (given and received)
// @access  Private
router.get('/my', async (req, res) => {
  try {
    const { type = 'all', page = 1, limit = 10 } = req.query;

    let query = {};
    
    if (type === 'given') {
      query.reviewer = req.user._id;
    } else if (type === 'received') {
      query.reviewee = req.user._id;
      query.isVisible = true;
    } else {
      // All reviews (given and received)
      query.$or = [
        { reviewer: req.user._id },
        { reviewee: req.user._id, isVisible: true }
      ];
    }

    const total = await Review.countDocuments(query);

    const reviews = await Review.find(query)
      .populate([
        { path: 'reviewer', select: 'name profilePictureUrl' },
        { path: 'reviewee', select: 'name profilePictureUrl' },
        { path: 'booking', select: 'title category createdAt', populate: { path: 'category', select: 'name' } }
      ])
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      success: true,
      reviews,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalReviews: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Get my reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching reviews'
    });
  }
});

// @route   GET /api/reviews/user/:userId
// @desc    Get reviews for a specific user (public)
// @access  Public
router.get('/user/:userId', async (req, res) => {
  try {
    const { page = 1, limit = 10, rating } = req.query;
    const userId = req.params.userId;

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    let query = {
      reviewee: userId,
      isVisible: true
    };

    // Filter by rating if specified
    if (rating) {
      query.rating = parseInt(rating);
    }

    const total = await Review.countDocuments(query);

    const reviews = await Review.find(query)
      .populate([
        { path: 'reviewer', select: 'name profilePictureUrl' },
        { path: 'booking', select: 'title category createdAt', populate: { path: 'category', select: 'name' } }
      ])
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Get rating breakdown
    const ratingBreakdown = await Review.aggregate([
      { $match: { reviewee: user._id, isVisible: true } },
      {
        $group: {
          _id: '$rating',
          count: { $sum: 1 }
        }
      }
    ]);

    const breakdown = {
      5: 0, 4: 0, 3: 0, 2: 0, 1: 0
    };
    ratingBreakdown.forEach(item => {
      breakdown[item._id] = item.count;
    });

    res.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        profilePictureUrl: user.profilePictureUrl,
        ratings: user.ratings
      },
      reviews,
      ratingBreakdown: breakdown,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalReviews: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Get user reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching user reviews'
    });
  }
});

// @route   GET /api/reviews/booking/:bookingId
// @desc    Get reviews for a specific booking
// @access  Private
router.get('/booking/:bookingId', async (req, res) => {
  try {
    const bookingId = req.params.bookingId;

    // Find the booking and check permissions
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user is part of this booking or is admin
    const isClient = booking.client.toString() === req.user._id.toString();
    const isProvider = booking.provider.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isClient && !isProvider && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Get reviews for this booking
    const reviews = await Review.find({ booking: bookingId })
      .populate([
        { path: 'reviewer', select: 'name profilePictureUrl' },
        { path: 'reviewee', select: 'name profilePictureUrl' }
      ])
      .sort({ createdAt: -1 });

    // Check if current user can still review
    const canReview = booking.status === 'completed' && 
      !reviews.some(review => review.reviewer.toString() === req.user._id.toString());

    res.json({
      success: true,
      booking: {
        _id: booking._id,
        title: booking.title,
        status: booking.status
      },
      reviews,
      canReview
    });

  } catch (error) {
    console.error('Get booking reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching booking reviews'
    });
  }
});

// @route   PUT /api/reviews/:id
// @desc    Update a review (within 24 hours)
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    const { rating, review } = req.body;
    const reviewId = req.params.id;

    if (!rating || !review) {
      return res.status(400).json({
        success: false,
        message: 'Please provide rating and review'
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    const existingReview = await Review.findOne({
      _id: reviewId,
      reviewer: req.user._id
    });

    if (!existingReview) {
      return res.status(404).json({
        success: false,
        message: 'Review not found or access denied'
      });
    }

    // Check if review is within 24 hours
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    if (existingReview.createdAt < twentyFourHoursAgo) {
      return res.status(400).json({
        success: false,
        message: 'Reviews can only be edited within 24 hours'
      });
    }

    const oldRating = existingReview.rating;
    
    // Update review
    existingReview.rating = rating;
    existingReview.review = review.trim();
    await existingReview.save();

    // Update user rating if rating changed
    if (oldRating !== rating) {
      await updateUserRatingAfterEdit(existingReview.reviewee, oldRating, rating);
    }

    await existingReview.populate([
      { path: 'reviewer', select: 'name profilePictureUrl' },
      { path: 'reviewee', select: 'name profilePictureUrl' }
    ]);

    res.json({
      success: true,
      message: 'Review updated successfully',
      review: existingReview
    });

  } catch (error) {
    console.error('Update review error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating review'
    });
  }
});

// @route   DELETE /api/reviews/:id
// @desc    Hide a review (Admin only)
// @access  Private (Admin)
router.delete('/:id', async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only admins can hide reviews'
      });
    }

    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    review.isVisible = false;
    await review.save();

    res.json({
      success: true,
      message: 'Review hidden successfully'
    });

  } catch (error) {
    console.error('Hide review error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error hiding review'
    });
  }
});

// Helper function to update user rating
async function updateUserRating(userId, newRating) {
  try {
    const user = await User.findById(userId);
    if (!user) return;

    // Get all visible reviews for this user
    const reviews = await Review.find({
      reviewee: userId,
      isVisible: true
    });

    if (reviews.length === 0) return;

    // Calculate new average and breakdown
    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let totalRating = 0;

    reviews.forEach(review => {
      breakdown[review.rating]++;
      totalRating += review.rating;
    });

    const average = totalRating / reviews.length;

    // Update user ratings
    user.ratings = {
      average: Math.round(average * 10) / 10, // Round to 1 decimal place
      count: reviews.length,
      breakdown
    };

    await user.save();
  } catch (error) {
    console.error('Update user rating error:', error);
  }
}

// Helper function to update user rating after edit
async function updateUserRatingAfterEdit(userId, oldRating, newRating) {
  try {
    const user = await User.findById(userId);
    if (!user) return;

    // Update breakdown
    user.ratings.breakdown[oldRating]--;
    user.ratings.breakdown[newRating]++;

    // Recalculate average
    let totalRating = 0;
    for (let rating = 1; rating <= 5; rating++) {
      totalRating += rating * user.ratings.breakdown[rating];
    }

    const average = totalRating / user.ratings.count;
    user.ratings.average = Math.round(average * 10) / 10;

    await user.save();
  } catch (error) {
    console.error('Update user rating after edit error:', error);
  }
}

module.exports = router;
