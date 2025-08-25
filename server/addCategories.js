const mongoose = require('mongoose');
const Category = require('./models/CategoryModel');
require('dotenv').config();

const categories = [
  { name: 'Plumbing', description: 'Professional plumbing services', icon: '🔧', isActive: true },
  { name: 'Electrical', description: 'Licensed electricians', icon: '⚡', isActive: true },
  { name: 'Carpentry', description: 'Skilled carpenters', icon: '🔨', isActive: true },
  { name: 'Cleaning', description: 'Professional cleaning', icon: '🧽', isActive: true },
  { name: 'Painting', description: 'Interior and exterior painting', icon: '🎨', isActive: true },
  { name: 'Gardening', description: 'Garden maintenance', icon: '🌱', isActive: true },
  { name: 'Masonry', description: 'Stone and brick work', icon: '🧱', isActive: true },
  { name: 'Roofing', description: 'Roof installation and repair', icon: '🏠', isActive: true }
];

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('✅ Connected to MongoDB');
    
    // Clear existing categories
    await Category.deleteMany({});
    console.log('🧹 Cleared existing categories');
    
    // Add new categories
    await Category.insertMany(categories);
    console.log('🎉 Categories added successfully!');
    console.log(`📊 Added ${categories.length} categories`);
    
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Error:', err);
    process.exit(1);
  });
