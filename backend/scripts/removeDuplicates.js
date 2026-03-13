const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Blackspot = require('../models/Blackspot.model');
const Accident = require('../models/Accident.model');

dotenv.config();

const removeDuplicates = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const allBlackspots = await Blackspot.find({}).lean();
    console.log(`\nTotal blackspots: ${allBlackspots.length}`);

    // Group by coordinates (rounded to avoid floating point issues)
    const groupedByLocation = {};
    
    allBlackspots.forEach(blackspot => {
      const lat = blackspot.center.coordinates[1].toFixed(6);
      const lng = blackspot.center.coordinates[0].toFixed(6);
      const key = `${lat},${lng}`;
      
      if (!groupedByLocation[key]) {
        groupedByLocation[key] = [];
      }
      groupedByLocation[key].push(blackspot);
    });

    console.log(`\nUnique locations: ${Object.keys(groupedByLocation).length}`);

    let duplicatesRemoved = 0;
    let accidentsDeleted = 0;

    // For each location group, keep the first one and delete the rest
    for (const [location, blackspots] of Object.entries(groupedByLocation)) {
      if (blackspots.length > 1) {
        console.log(`\nLocation ${location}: Found ${blackspots.length} duplicates`);
        
        // Keep the first one, delete the rest
        const toKeep = blackspots[0];
        const toDelete = blackspots.slice(1);
        
        for (const duplicate of toDelete) {
          console.log(`  Deleting: ${duplicate.address}`);
          
          // Delete associated accidents
          const accidentCount = await Accident.deleteMany({ 
            _id: { $in: duplicate.accidents } 
          });
          accidentsDeleted += accidentCount.deletedCount;
          
          // Delete the blackspot
          await Blackspot.deleteOne({ _id: duplicate._id });
          duplicatesRemoved++;
        }
        
        console.log(`  Kept: ${toKeep.address} (${toKeep.accidentCount} accidents)`);
      }
    }

    console.log(`\n✅ Cleanup completed!`);
    console.log(`📊 Duplicates removed: ${duplicatesRemoved}`);
    console.log(`📊 Accidents deleted: ${accidentsDeleted}`);
    
    const remaining = await Blackspot.countDocuments();
    console.log(`📊 Remaining blackspots: ${remaining}`);

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

removeDuplicates();
