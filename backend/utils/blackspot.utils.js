const Accident = require('../models/Accident.model');
const Blackspot = require('../models/Blackspot.model');

// Configuration from environment variables
const BLACKSPOT_RADIUS = parseInt(process.env.BLACKSPOT_RADIUS) || 500; // meters
const MIN_ACCIDENTS = parseInt(process.env.MIN_ACCIDENTS_FOR_BLACKSPOT) || 5;
const TIME_PERIOD_DAYS = parseInt(process.env.BLACKSPOT_TIME_PERIOD_DAYS) || 365;

/**
 * Check if a new accident creates or updates a blackspot
 */
async function checkAndUpdateBlackspots(newAccident, io = null) {
  try {
    // Calculate date threshold
    const dateThreshold = new Date();
    dateThreshold.setDate(dateThreshold.getDate() - TIME_PERIOD_DAYS);

    // Find nearby accidents within the radius and time period
    const nearbyAccidents = await Accident.find({
      _id: { $ne: newAccident._id },
      dateTime: { $gte: dateThreshold },
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: newAccident.location.coordinates
          },
          $maxDistance: BLACKSPOT_RADIUS
        }
      }
    });

    // Check if we have enough accidents to form/update a blackspot
    const totalAccidents = nearbyAccidents.length + 1; // +1 for the new accident

    if (totalAccidents >= MIN_ACCIDENTS) {
      // Calculate center point (average of all accident locations)
      const allAccidents = [...nearbyAccidents, newAccident];
      const centerLng = allAccidents.reduce((sum, acc) => sum + acc.location.coordinates[0], 0) / allAccidents.length;
      const centerLat = allAccidents.reduce((sum, acc) => sum + acc.location.coordinates[1], 0) / allAccidents.length;

      // Check if a blackspot already exists at this location
      const existingBlackspot = await Blackspot.findOne({
        center: {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [centerLng, centerLat]
            },
            $maxDistance: BLACKSPOT_RADIUS
          }
        }
      });

      if (existingBlackspot) {
        // Update existing blackspot
        await updateBlackspot(existingBlackspot, allAccidents);
        
        // Link accident to blackspot
        newAccident.blackspot = existingBlackspot._id;
        await newAccident.save();
        
        // Emit real-time update
        if (io) {
          io.emit('blackspot-updated', existingBlackspot);
        }
        
        return existingBlackspot;
      } else {
        // Create new blackspot
        const blackspot = await createBlackspot([centerLng, centerLat], allAccidents, newAccident);
        
        // Link accident to blackspot
        newAccident.blackspot = blackspot._id;
        await newAccident.save();
        
        // Emit real-time update for new blackspot
        if (io) {
          io.emit('new-blackspot', blackspot);
        }
        
        return blackspot;
      }
    }

    return null;
  } catch (error) {
    console.error('Error checking/updating blackspots:', error);
    throw error;
  }
}

/**
 * Create a new blackspot
 */
async function createBlackspot(coordinates, accidents, newAccident) {
  try {
    const accidentIds = accidents.map(acc => acc._id);
    
    // Calculate statistics
    const stats = calculateBlackspotStatistics(accidents);

    const blackspot = new Blackspot({
      center: {
        type: 'Point',
        coordinates: coordinates
      },
      radius: BLACKSPOT_RADIUS,
      highway: newAccident.highway,
      address: newAccident.address,
      accidents: accidentIds,
      accidentCount: accidents.length,
      fatalities: stats.totalFatalities,
      injuries: stats.totalInjuries,
      dateRange: {
        firstAccident: stats.firstAccident,
        lastAccident: stats.lastAccident
      },
      statistics: {
        mostCommonVehicleType: stats.mostCommonVehicle,
        mostCommonTimeOfDay: stats.mostCommonTimeOfDay,
        mostCommonWeather: stats.mostCommonWeather,
        averageFatalitiesPerAccident: stats.avgFatalities
      }
    });

    // Calculate severity
    blackspot.calculateSeverity();

    await blackspot.save();

    // Update all accidents to link to this blackspot
    await Accident.updateMany(
      { _id: { $in: accidentIds } },
      { blackspot: blackspot._id }
    );

    console.log(`✅ New blackspot created at [${coordinates}] with ${accidents.length} accidents`);

    return blackspot;
  } catch (error) {
    console.error('Error creating blackspot:', error);
    throw error;
  }
}

/**
 * Update an existing blackspot
 */
async function updateBlackspot(blackspot, accidents) {
  try {
    const accidentIds = accidents.map(acc => acc._id);
    
    // Calculate updated statistics
    const stats = calculateBlackspotStatistics(accidents);

    blackspot.accidents = accidentIds;
    blackspot.accidentCount = accidents.length;
    blackspot.fatalities = stats.totalFatalities;
    blackspot.injuries = stats.totalInjuries;
    blackspot.dateRange = {
      firstAccident: stats.firstAccident,
      lastAccident: stats.lastAccident
    };
    blackspot.statistics = {
      mostCommonVehicleType: stats.mostCommonVehicle,
      mostCommonTimeOfDay: stats.mostCommonTimeOfDay,
      mostCommonWeather: stats.mostCommonWeather,
      averageFatalitiesPerAccident: stats.avgFatalities
    };

    // Recalculate severity
    blackspot.calculateSeverity();

    await blackspot.save();

    console.log(`✅ Blackspot updated: ${blackspot._id} now has ${accidents.length} accidents`);

    return blackspot;
  } catch (error) {
    console.error('Error updating blackspot:', error);
    throw error;
  }
}

/**
 * Calculate statistics from accidents
 */
function calculateBlackspotStatistics(accidents) {
  const totalFatalities = accidents.reduce((sum, acc) => sum + (acc.victims?.fatalities || 0), 0);
  const totalInjuries = accidents.reduce((sum, acc) => sum + (acc.victims?.injuries || 0), 0);
  
  // Find date range
  const dates = accidents.map(acc => new Date(acc.dateTime));
  const firstAccident = new Date(Math.min(...dates));
  const lastAccident = new Date(Math.max(...dates));

  // Most common vehicle type
  const vehicleTypes = {};
  accidents.forEach(acc => {
    acc.vehiclesInvolved?.forEach(vehicle => {
      vehicleTypes[vehicle.type] = (vehicleTypes[vehicle.type] || 0) + vehicle.count;
    });
  });
  const mostCommonVehicle = Object.keys(vehicleTypes).reduce((a, b) => 
    vehicleTypes[a] > vehicleTypes[b] ? a : b, 'Unknown'
  );

  // Most common time of day
  const timeOfDay = accidents.map(acc => {
    const hour = new Date(acc.dateTime).getHours();
    if (hour >= 6 && hour < 12) return 'Morning';
    if (hour >= 12 && hour < 17) return 'Afternoon';
    if (hour >= 17 && hour < 21) return 'Evening';
    return 'Night';
  });
  const mostCommonTimeOfDay = mode(timeOfDay);

  // Most common weather
  const weatherConditions = accidents.map(acc => acc.weather).filter(w => w);
  const mostCommonWeather = weatherConditions.length > 0 ? mode(weatherConditions) : 'Unknown';

  // Average fatalities per accident
  const avgFatalities = (totalFatalities / accidents.length).toFixed(2);

  return {
    totalFatalities,
    totalInjuries,
    firstAccident,
    lastAccident,
    mostCommonVehicle,
    mostCommonTimeOfDay,
    mostCommonWeather,
    avgFatalities: parseFloat(avgFatalities)
  };
}

/**
 * Helper function to find mode (most common value) in an array
 */
function mode(arr) {
  if (arr.length === 0) return 'Unknown';
  const counts = {};
  arr.forEach(val => {
    counts[val] = (counts[val] || 0) + 1;
  });
  return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
}

/**
 * Recalculate all blackspots (useful for maintenance/updates)
 */
async function recalculateAllBlackspots() {
  try {
    console.log('🔄 Recalculating all blackspots...');
    
    // Get all active blackspots
    const blackspots = await Blackspot.find({ isActive: true });

    for (const blackspot of blackspots) {
      // Get all accidents in this blackspot
      const accidents = await Accident.find({ 
        _id: { $in: blackspot.accidents }
      });

      if (accidents.length >= MIN_ACCIDENTS) {
        await updateBlackspot(blackspot, accidents);
      } else {
        // Deactivate blackspot if it no longer meets criteria
        blackspot.isActive = false;
        await blackspot.save();
        console.log(`⚠️ Blackspot ${blackspot._id} deactivated (insufficient accidents)`);
      }
    }

    console.log('✅ All blackspots recalculated');
  } catch (error) {
    console.error('Error recalculating blackspots:', error);
    throw error;
  }
}

module.exports = {
  checkAndUpdateBlackspots,
  createBlackspot,
  updateBlackspot,
  recalculateAllBlackspots,
  BLACKSPOT_RADIUS,
  MIN_ACCIDENTS,
  TIME_PERIOD_DAYS
};
