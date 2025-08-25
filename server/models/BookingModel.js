const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  provider: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  location: {
    region: {
      type: String,
      enum: [
        "Adamawa", "Centre", "East", "Far North", "Littoral", 
        "North", "North West", "South", "South West", "West"
      ],
      required: true
    },
    city: { type: String, required: true },
    quarter: { type: String, required: true },
    address: { type: String, trim: true }
  },
  preferredDate: {
    type: Date,
    required: true
  },
  inspectionNeeded: {
    type: Boolean,
    default: false
  },
  inspection: {
    fee: { type: Number, default: 0 },
    isCompleted: { type: Boolean, default: false },
    completedAt: { type: Date },
    notes: { type: String, trim: true }
  },
  pricing: {
    inspectionFee: { type: Number, default: 0 },
    finalPrice: { type: Number },
    currency: { type: String, default: 'XAF' },
    negotiationStatus: {
      type: String,
      enum: ['pending', 'agreed', 'disputed'],
      default: 'pending'
    }
  },
  status: {
    type: String,
    enum: [
      'pending_provider_response',
      'negotiating',
      'inspection_scheduled',
      'inspection_paid',
      'inspection_completed',
      'final_quote_pending',
      'payment_pending',
      'in_progress',
      'completed',
      'cancelled',
      'disputed'
    ],
    default: 'pending_provider_response'
  },
  escrow: {
    transactionId: { type: String },
    amount: { type: Number },
    status: {
      type: String,
      enum: ['none', 'held', 'released', 'refunded'],
      default: 'none'
    },
    heldAt: { type: Date },
    releasedAt: { type: Date }
  },
  timeline: [{
    action: { type: String, required: true },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    timestamp: { type: Date, default: Date.now },
    notes: { type: String, trim: true }
  }],
  images: [{ type: String }], // URLs to booking images
  documents: [{ type: String }], // URLs to related documents
  ratings: {
    clientRating: {
      score: { type: Number, min: 1, max: 5 },
      review: { type: String, trim: true },
      ratedAt: { type: Date }
    },
    providerRating: {
      score: { type: Number, min: 1, max: 5 },
      review: { type: String, trim: true },
      ratedAt: { type: Date }
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field on save
bookingSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Indexes for better query performance
bookingSchema.index({ client: 1, status: 1 });
bookingSchema.index({ provider: 1, status: 1 });
bookingSchema.index({ category: 1 });
bookingSchema.index({ 'location.region': 1, 'location.city': 1 });
bookingSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Booking', bookingSchema);
