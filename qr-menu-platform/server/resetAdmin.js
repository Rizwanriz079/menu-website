// Script to reset admin password
const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const resetAdmin = async () => {
  await connectDB();

  try {
    // Find admin user
    const admin = await User.findOne({ email: 'admin@menuqr.com' });

    if (!admin) {
      // Create admin if doesn't exist (password will be auto-hashed by pre-save hook)
      await User.create({
        name: 'Admin',
        email: 'admin@menuqr.com',
        password: 'Admin@123',
        role: 'admin'
      });
      console.log('Admin user created!');
    } else {
      // Reset password (will be auto-hashed by pre-save hook)
      admin.password = 'Admin@123';
      await admin.save();
      console.log('Admin password reset successfully!');
    }

    console.log('');
    console.log('Admin Credentials:');
    console.log('Email: admin@menuqr.com');
    console.log('Password: Admin@123');

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

resetAdmin();
