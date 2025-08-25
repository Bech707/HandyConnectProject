const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
  region: {
    type: String,
    enum: [
      "Adamawa", "Centre", "East", "Far North", "Littoral", 
      "North", "North West", "South", "South West", "West"
    ],
    required: true
  },
  cities: [{
    name: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true }
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for better query performance
locationSchema.index({ region: 1 });
locationSchema.index({ 'cities.name': 1 });

module.exports = mongoose.model('Location', locationSchema);
