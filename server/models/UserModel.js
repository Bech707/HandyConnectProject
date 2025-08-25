const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String },
  
    roles: [{ type: String, enum: ["client", "provider", "approved_provider", "admin"] }],
    role: { type: String, enum: ["client", "provider", "approved_provider", "admin"], default: "client" },
    status: { type: String, enum: ["verification_pending", "approved", "rejected"], default: "verification_pending" },
  
    // Required identification for all users
    idDocumentType: { 
      type: String, 
      enum: ["National ID", "Passport", "Driver's License", "national id", "passport", "driver's license"], 
      required: true 
    },
    idDocumentUrl: { type: String, required: true },
    // Optional profile picture
    profilePicture: { type: String },
  
    // Cameroon-specific location
    location: {
      region: { 
        type: String, 
        enum: [
          "Adamawa", "Centre", "East", "Far North", "Littoral", 
          "North", "Northwest", "South", "Southwest", "West"
        ],
        required: true
      },
      city: { type: String, required: true },
      quarter: { type: String, required: true }
    },
  
    // Provider-only fields
    categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }], // Reference to Category model
    certificates: [{ type: String }],
    portfolio: [{ type: String }], // URLs to portfolio images
    bio: { type: String, trim: true, maxlength: 500 },
    
    // Rating system
    ratings: {
      average: { type: Number, default: 0 },
      count: { type: Number, default: 0 },
      breakdown: {
        5: { type: Number, default: 0 },
        4: { type: Number, default: 0 },
        3: { type: Number, default: 0 },
        2: { type: Number, default: 0 },
        1: { type: Number, default: 0 }
      }
    },
    
    // Client-only fields
    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // Favorite providers
    
    // Activity tracking
    lastActive: { type: Date, default: Date.now },
    isOnline: { type: Boolean, default: false },
    
    createdAt: { type: Date, default: Date.now }
  });

module.exports = mongoose.model('User', UserSchema);