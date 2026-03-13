const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Blackspot = require('../models/Blackspot.model');

dotenv.config();

const checkData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const total = await Blackspot.countDocuments();
    const active = await Blackspot.countDocuments({ isActive: true });
    
    console.log('\n📊 Database Statistics:');
    console.log(`Total blackspots: ${total}`);
    console.log(`Active blackspots: ${active}`);
    console.log(`Inactive blackspots: ${total - active}`);

    if (total > 0) {
      const sample = await Blackspot.findOne().lean();
      console.log('\n📍 Sample Blackspot:');
      console.log(JSON.stringify(sample, null, 2));
    } else {
      console.log('\n⚠️ No blackspots found in database!');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

checkData();
