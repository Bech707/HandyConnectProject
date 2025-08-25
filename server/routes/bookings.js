const express = require('express');
const Booking = require('../models/BookingModel');
const User = require('../models/UserModel');
const Category = require('../models/CategoryModel');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// @route   POST /api/bookings
// @desc    Create a direct booking (Client only)
// @access  Private (Client)
router.post('/', authorizeRoles('client'), async (req, res) => {
  try {
    const {
      providerId,
      category,
      title,
      description,
      location,
      preferredDate,
      inspectionNeeded,
      images
    } = req.body;

    // Validate required fields
    if (!providerId || !category || !title || !description || !location || !preferredDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Validate provider exists and is approved
    const provider = await User.findOne({ 
      _id: providerId, 
      role: 'provider', 
      status: 'approved' 
    });
    if (!provider) {
      return res.status(400).json({
        success: false,
        message: 'Provider not found or not approved'
      });
    }

    // Validate category exists and provider offers this service
    const validCategory = await Category.findOne({ _id: category, isActive: true });
    if (!validCategory) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category'
      });
    }

    const providerOffersService = provider.categories.some(cat => 
      cat.toString() === category.toString()
    );
    if (!providerOffersService) {
      return res.status(400).json({
        success: false,
        message: 'Provider does not offer this service'
      });
    }

    // Create new booking
    const newBooking = new Booking({
      client: req.user._id,
      provider: providerId,
      category,
      title,
      description,
      location,
      preferredDate: new Date(preferredDate),
      inspectionNeeded: inspectionNeeded || false,
      images: images || [],
      timeline: [{
        action: 'booking_created',
        actor: req.user._id,
        notes: 'Direct booking created by client'
      }]
    });

    await newBooking.save();
    await newBooking.populate([
      { path: 'client', select: 'name profilePictureUrl location' },
      { path: 'provider', select: 'name profilePictureUrl location ratings bio' },
      { path: 'category', select: 'name description icon' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      booking: newBooking
    });

  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating booking'
    });
  }
});

// @route   GET /api/bookings
// @desc    Get user's bookings
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, status, role } = req.query;
    
    let query = {};

    // Build query based on user role
    if (req.user.role === 'client') {
      query.client = req.user._id;
    } else if (req.user.role === 'provider') {
      query.provider = req.user._id;
    } else if (req.user.role === 'admin') {
      // Admin can see all bookings
    }

    // Filter by status
    if (status && status !== 'all') {
      query.status = status;
    }

    // Get total count for pagination
    const total = await Booking.countDocuments(query);

    // Get bookings with pagination
    const bookings = await Booking.find(query)
      .populate([
        { path: 'client', select: 'name profilePictureUrl location' },
        { path: 'provider', select: 'name profilePictureUrl location ratings bio' },
        { path: 'category', select: 'name description icon' }
      ])
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      success: true,
      bookings,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalBookings: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching bookings'
    });
  }
});

// @route   GET /api/bookings/:id
// @desc    Get single booking details
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate([
        { path: 'client', select: 'name profilePictureUrl location ratings' },
        { path: 'provider', select: 'name profilePictureUrl location ratings bio categories' },
        { path: 'category', select: 'name description icon' },
        { path: 'timeline.actor', select: 'name' }
      ]);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check permissions
    const isClient = booking.client._id.toString() === req.user._id.toString();
    const isProvider = booking.provider._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isClient && !isProvider && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      booking
    });

  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching booking'
    });
  }
});

// @route   PUT /api/bookings/:id/respond
// @desc    Provider responds to booking request
// @access  Private (Provider)
router.put('/:id/respond', authorizeRoles('provider'), async (req, res) => {
  try {
    const { response, inspectionFee, message } = req.body;
    const bookingId = req.params.id;

    if (!response || !['accept', 'reject'].includes(response)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid response (accept/reject)'
      });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user is the assigned provider
    if (booking.provider.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    if (booking.status !== 'pending_provider_response') {
      return res.status(400).json({
        success: false,
        message: 'Booking is not pending provider response'
      });
    }

    if (response === 'accept') {
      // If inspection needed, require inspection fee
      if (booking.inspectionNeeded) {
        if (!inspectionFee || inspectionFee <= 0) {
          return res.status(400).json({
            success: false,
            message: 'Inspection fee is required when inspection is needed'
          });
        }
        booking.inspection.fee = inspectionFee;
        booking.pricing.inspectionFee = inspectionFee;
        booking.status = 'inspection_scheduled';
      } else {
        booking.status = 'negotiating';
      }

      booking.timeline.push({
        action: 'provider_accepted',
        actor: req.user._id,
        notes: message || 'Provider accepted the booking'
      });
    } else {
      booking.status = 'cancelled';
      booking.timeline.push({
        action: 'provider_rejected',
        actor: req.user._id,
        notes: message || 'Provider rejected the booking'
      });
    }

    await booking.save();
    await booking.populate([
      { path: 'client', select: 'name profilePictureUrl' },
      { path: 'provider', select: 'name profilePictureUrl' }
    ]);

    res.json({
      success: true,
      message: `Booking ${response}ed successfully`,
      booking
    });

  } catch (error) {
    console.error('Respond to booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error responding to booking'
    });
  }
});

// @route   PUT /api/bookings/:id/pay-inspection
// @desc    Client pays inspection fee (escrow)
// @access  Private (Client)
router.put('/:id/pay-inspection', authorizeRoles('client'), async (req, res) => {
  try {
    const bookingId = req.params.id;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user is the client
    if (booking.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    if (booking.status !== 'inspection_scheduled') {
      return res.status(400).json({
        success: false,
        message: 'Booking is not ready for inspection payment'
      });
    }

    // TODO: Integrate with actual payment gateway
    // For now, simulate escrow payment
    booking.escrow = {
      transactionId: `insp_${Date.now()}`,
      amount: booking.inspection.fee,
      status: 'held',
      heldAt: new Date()
    };

    booking.status = 'inspection_paid';
    booking.timeline.push({
      action: 'inspection_paid',
      actor: req.user._id,
      notes: `Inspection fee of ${booking.inspection.fee} XAF paid into escrow`
    });

    await booking.save();

    res.json({
      success: true,
      message: 'Inspection fee paid successfully',
      booking
    });

  } catch (error) {
    console.error('Pay inspection error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error processing inspection payment'
    });
  }
});

// @route   PUT /api/bookings/:id/complete-inspection
// @desc    Mark inspection as completed (Provider)
// @access  Private (Provider)
router.put('/:id/complete-inspection', authorizeRoles('provider'), async (req, res) => {
  try {
    const { notes } = req.body;
    const bookingId = req.params.id;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user is the provider
    if (booking.provider.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    if (booking.status !== 'inspection_paid') {
      return res.status(400).json({
        success: false,
        message: 'Inspection payment not confirmed'
      });
    }

    // Complete inspection and release inspection fee
    booking.inspection.isCompleted = true;
    booking.inspection.completedAt = new Date();
    booking.inspection.notes = notes || '';
    
    // Release inspection fee from escrow
    booking.escrow.status = 'released';
    booking.escrow.releasedAt = new Date();
    
    booking.status = 'inspection_completed';
    booking.timeline.push({
      action: 'inspection_completed',
      actor: req.user._id,
      notes: notes || 'Inspection completed'
    });

    await booking.save();

    res.json({
      success: true,
      message: 'Inspection completed and fee released',
      booking
    });

  } catch (error) {
    console.error('Complete inspection error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error completing inspection'
    });
  }
});

// @route   PUT /api/bookings/:id/set-final-price
// @desc    Set final price after negotiation
// @access  Private (Provider)
router.put('/:id/set-final-price', authorizeRoles('provider'), async (req, res) => {
  try {
    const { finalPrice } = req.body;
    const bookingId = req.params.id;

    if (!finalPrice || finalPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid final price'
      });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user is the provider
    if (booking.provider.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const validStatuses = ['negotiating', 'inspection_completed'];
    if (!validStatuses.includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot set final price at this stage'
      });
    }

    booking.pricing.finalPrice = finalPrice;
    booking.pricing.negotiationStatus = 'agreed';
    booking.status = 'payment_pending';
    
    booking.timeline.push({
      action: 'final_price_set',
      actor: req.user._id,
      notes: `Final price set to ${finalPrice} XAF`
    });

    await booking.save();

    res.json({
      success: true,
      message: 'Final price set successfully',
      booking
    });

  } catch (error) {
    console.error('Set final price error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error setting final price'
    });
  }
});

// @route   PUT /api/bookings/:id/pay-final
// @desc    Client pays final amount (escrow)
// @access  Private (Client)
router.put('/:id/pay-final', authorizeRoles('client'), async (req, res) => {
  try {
    const bookingId = req.params.id;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user is the client
    if (booking.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    if (booking.status !== 'payment_pending') {
      return res.status(400).json({
        success: false,
        message: 'Booking is not ready for final payment'
      });
    }

    // TODO: Integrate with actual payment gateway
    // For now, simulate escrow payment
    booking.escrow = {
      transactionId: `final_${Date.now()}`,
      amount: booking.pricing.finalPrice,
      status: 'held',
      heldAt: new Date()
    };

    booking.status = 'in_progress';
    booking.timeline.push({
      action: 'final_payment_made',
      actor: req.user._id,
      notes: `Final payment of ${booking.pricing.finalPrice} XAF paid into escrow`
    });

    await booking.save();

    res.json({
      success: true,
      message: 'Final payment made successfully',
      booking
    });

  } catch (error) {
    console.error('Pay final error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error processing final payment'
    });
  }
});

// @route   PUT /api/bookings/:id/complete
// @desc    Mark booking as completed (both parties must confirm)
// @access  Private
router.put('/:id/complete', async (req, res) => {
  try {
    const bookingId = req.params.id;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check permissions
    const isClient = booking.client.toString() === req.user._id.toString();
    const isProvider = booking.provider.toString() === req.user._id.toString();

    if (!isClient && !isProvider) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    if (booking.status !== 'in_progress') {
      return res.status(400).json({
        success: false,
        message: 'Booking is not in progress'
      });
    }

    // Check if both parties have confirmed completion
    const clientConfirmed = booking.timeline.some(t => 
      t.action === 'client_confirmed_completion' && 
      t.actor.toString() === booking.client.toString()
    );
    const providerConfirmed = booking.timeline.some(t => 
      t.action === 'provider_confirmed_completion' && 
      t.actor.toString() === booking.provider.toString()
    );

    const action = isClient ? 'client_confirmed_completion' : 'provider_confirmed_completion';
    const alreadyConfirmed = booking.timeline.some(t => 
      t.action === action && t.actor.toString() === req.user._id.toString()
    );

    if (alreadyConfirmed) {
      return res.status(400).json({
        success: false,
        message: 'You have already confirmed completion'
      });
    }

    // Add confirmation
    booking.timeline.push({
      action,
      actor: req.user._id,
      notes: `${isClient ? 'Client' : 'Provider'} confirmed job completion`
    });

    // Check if both have now confirmed
    const bothConfirmed = (isClient && providerConfirmed) || (isProvider && clientConfirmed);

    if (bothConfirmed) {
      // Release escrow payment
      booking.escrow.status = 'released';
      booking.escrow.releasedAt = new Date();
      booking.status = 'completed';
      
      booking.timeline.push({
        action: 'job_completed',
        actor: req.user._id,
        notes: 'Job completed and payment released'
      });
    }

    await booking.save();

    res.json({
      success: true,
      message: bothConfirmed ? 'Job completed and payment released' : 'Completion confirmed, waiting for other party',
      booking
    });

  } catch (error) {
    console.error('Complete booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error completing booking'
    });
  }
});

module.exports = router;
