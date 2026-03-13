const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User.model');

// Load environment variables
dotenv.config();

const seedAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log('📦 Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@blackspot.com' });
    
    if (existingAdmin) {
      console.log('⚠️ Admin user already exists');
      process.exit(0);
    }

    // Create admin user
    const admin = new User({
      name: 'System Administrator',
      email: 'admin@blackspot.com',
      password: 'admin123', // Change this in production!
      role: 'admin',
      phone: '+1234567890',
      employeeId: 'ADMIN001',
      isActive: true
    });

    await admin.save();

    console.log('✅ Admin user created successfully');
    console.log('📧 Email: admin@blackspot.com');
    console.log('🔑 Password: admin123');
    console.log('⚠️ Please change the password after first login!');

    // Create sample field officer
    const fieldOfficer = new User({
      name: 'John Field Officer',
      email: 'officer@blackspot.com',
      password: 'officer123',
      role: 'field_officer',
      phone: '+1234567891',
      employeeId: 'FO001',
      isActive: true
    });

    await fieldOfficer.save();

    console.log('✅ Sample field officer created');
    console.log('📧 Email: officer@blackspot.com');
    console.log('🔑 Password: officer123');

    // Create sample public user
    const publicUser = new User({
      name: 'Jane Public',
      email: 'user@blackspot.com',
      password: 'user123',
      role: 'public',
      phone: '+1234567892',
      isActive: true
    });

    await publicUser.save();

    console.log('✅ Sample public user created');
    console.log('📧 Email: user@blackspot.com');
    console.log('🔑 Password: user123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedAdmin();
