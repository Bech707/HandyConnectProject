const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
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
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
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
  budgetRange: {
    min: { type: Number, required: true },
    max: { type: Number, required: true },
    currency: { type: String, default: 'XAF' }
  },
  preferredDate: {
    type: Date,
    required: true
  },
  urgency: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['open', 'in_progress', 'completed', 'cancelled', 'expired'],
    default: 'open'
  },
  applications: [{
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    proposedPrice: { type: Number, required: true },
    message: { type: String, trim: true },
    appliedAt: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending'
    }
  }],
  selectedProvider: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  images: [{ type: String }], // URLs to task images
  expiresAt: {
    type: Date,
    default: function() {
      return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days from now
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for better query performance
taskSchema.index({ category: 1, status: 1 });
taskSchema.index({ 'location.region': 1, 'location.city': 1 });
taskSchema.index({ client: 1 });
taskSchema.index({ expiresAt: 1 });

module.exports = mongoose.model('Task', taskSchema);
