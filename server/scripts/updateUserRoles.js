const mongoose = require('mongoose');
const User = require('../models/UserModel');

// Update users to have proper roles array
const updateUsers = async () => {
  try {
    console.log('Starting user roles migration...');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/handyconnect');

    // Get all users
    const users = await User.find({});
    console.log(`Found ${users.length} users to update`);

    for (const user of users) {
      // Skip users that already have roles array
      if (user.roles && user.roles.length > 0) {
        continue;
      }

      // Start with client role for everyone
      const roles = ['client'];

      // Add provider role if user is a provider
      if (user.role === 'provider' || user.role === 'approved_provider') {
        roles.push('provider');
      }

      // Add admin role if user is admin
      if (user.role === 'admin') {
        roles.push('admin');
      }

      // Update user
      user.roles = roles;
      await user.save();
      console.log(`Updated user ${user.email} with roles: ${roles.join(', ')}`);
    }

    console.log('Migration completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

// Run the migration
updateUsers();
