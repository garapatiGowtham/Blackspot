const XLSX = require('xlsx');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Blackspot = require('../models/Blackspot.model');
const Accident = require('../models/Accident.model');
const User = require('../models/User.model');

// Load environment variables
dotenv.config();

const importBlackspotData = async (excelFilePath) => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('📦 Connected to MongoDB');

    // Read Excel file
    console.log('📖 Reading Excel file...');
    const workbook = XLSX.readFile(excelFilePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    // Convert to JSON
    const data = XLSX.utils.sheet_to_json(worksheet);
    console.log(`📊 Found ${data.length} blackspot records`);

    // Get a field officer user to assign as reporter
    let fieldOfficer = await User.findOne({ role: 'field_officer' });
    if (!fieldOfficer) {
      console.log('⚠️ No field officer found, creating one...');
      fieldOfficer = new User({
        name: 'Data Import Officer',
        email: 'import@blackspot.com',
        password: 'import123',
        role: 'field_officer',
        employeeId: 'IMP001'
      });
      await fieldOfficer.save();
    }

    let successCount = 0;
    let errorCount = 0;

    // Process each blackspot
    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      
      try {
        // Skip header row or empty rows
        if (!row || row['Sl. No.'] === 'Sl. No.' || row['Sl. No.'] === 1) {
          if (i === 0) continue; // Skip header
        }

        // Extract data - try multiple possible column name variations
        let latitude = parseFloat(row['Latitude'] || row['Latitude Latitude'] || row['__EMPTY_12']);
        let longitude = parseFloat(row['Longitude'] || row['Longitude Longitude'] || row['__EMPTY_13']);
        
        // Also try with different column references
        const keys = Object.keys(row);
        if (isNaN(latitude)) {
          // Find latitude in last few columns
          for (let k = keys.length - 2; k < keys.length; k++) {
            const val = parseFloat(row[keys[k]]);
            if (!isNaN(val) && val > 10 && val < 90) {
              latitude = val;
              break;
            }
          }
        }
        if (isNaN(longitude)) {
          // Find longitude in last few columns  
          for (let k = keys.length - 2; k < keys.length; k++) {
            const val = parseFloat(row[keys[k]]);
            if (!isNaN(val) && val > 70 && val < 100) {
              longitude = val;
              break;
            }
          }
        }
        
        // Skip if coordinates are invalid
        if (isNaN(latitude) || isNaN(longitude)) {
          console.log(`⚠️ Row ${i + 1}: Invalid coordinates (${latitude}, ${longitude}), skipping...`);
          errorCount++;
          continue;
        }

        const locationName = row['Name of the location/place'] || row['__EMPTY_2'] || 'Unknown Location';
        const roadType = row['Type of Roads (NH/SH/ MDR/ORs)'] || row['__EMPTY_1'] || 'Other Road';
        const policeStation = row['Name of Jurisdictional Police Station'] || row['__EMPTY_0'] || '';
        
        // Get accident counts - try different column references
        const accidents2023 = parseInt(row['2023'] || row['__EMPTY_4'] || 0);
        const accidents2024 = parseInt(row['2024'] || row['__EMPTY_5'] || 0);
        const accidents2025 = parseInt(row['2025'] || row['__EMPTY_6'] || 0);
        const totalAccidents = parseInt(row['Total of all three years >/= 5'] || row['__EMPTY_7']) || 
                               (accidents2023 + accidents2024 + accidents2025);

        // Get fatality counts
        const fatalities2023 = parseInt(row['2023.1'] || row['__EMPTY_8'] || 0);
        const fatalities2024 = parseInt(row['2024.1'] || row['__EMPTY_9'] || 0);
        const fatalities2025 = parseInt(row['2025.1'] || row['__EMPTY_10'] || 0);
        const totalFatalities = parseInt(row['Total of all three years >/= 5.1'] || row['__EMPTY_11']) || 
                               (fatalities2023 + fatalities2024 + fatalities2025);

        // Calculate total injuries (estimate as 3x fatalities if not provided)
        const totalInjuries = totalFatalities * 3;

        // Create blackspot
        const blackspot = new Blackspot({
          center: {
            type: 'Point',
            coordinates: [longitude, latitude]
          },
          radius: 500,
          highway: {
            name: roadType,
            number: roadType
          },
          address: locationName,
          accidents: [], // Will be populated when we create accidents
          accidentCount: totalAccidents,
          fatalities: totalFatalities,
          injuries: totalInjuries,
          dateRange: {
            firstAccident: new Date('2023-01-01'),
            lastAccident: new Date('2025-12-31')
          },
          statistics: {
            mostCommonVehicleType: 'Car',
            mostCommonTimeOfDay: 'Evening',
            mostCommonWeather: 'Clear',
            averageFatalitiesPerAccident: totalAccidents > 0 ? (totalFatalities / totalAccidents).toFixed(2) : 0
          },
          isActive: true
        });

        // Calculate severity
        blackspot.calculateSeverity();

        await blackspot.save();

        // Create sample accidents for this blackspot
        const accidentIds = [];
        const accidentsToCreate = Math.min(totalAccidents, 10); // Create up to 10 sample accidents

        for (let j = 0; j < accidentsToCreate; j++) {
          // Distribute accidents across the years
          let year = 2023;
          if (j < accidents2025) year = 2025;
          else if (j < accidents2025 + accidents2024) year = 2024;

          // Random date within the year
          const month = Math.floor(Math.random() * 12) + 1;
          const day = Math.floor(Math.random() * 28) + 1;
          const accidentDate = new Date(`${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`);

          // Random offset from blackspot center (within 500m)
          const latOffset = (Math.random() - 0.5) * 0.009; // ~500m in degrees
          const lngOffset = (Math.random() - 0.5) * 0.009;

          // Determine if this accident was fatal
          const isFatal = j < (totalFatalities * accidentsToCreate / totalAccidents);
          const numFatalities = isFatal ? Math.floor(Math.random() * 2) + 1 : 0;
          const numInjuries = Math.floor(Math.random() * 3) + 1;

          const accident = new Accident({
            location: {
              type: 'Point',
              coordinates: [longitude + lngOffset, latitude + latOffset]
            },
            address: locationName,
            highway: {
              name: roadType,
              number: roadType
            },
            dateTime: accidentDate,
            vehiclesInvolved: [
              { type: ['Car', 'Truck', 'Motorcycle', 'Bus'][Math.floor(Math.random() * 4)], count: 1 },
              { type: ['Car', 'Motorcycle'][Math.floor(Math.random() * 2)], count: 1 }
            ],
            totalVehicles: 2,
            victims: {
              total: numFatalities + numInjuries,
              fatalities: numFatalities,
              injuries: numInjuries,
              ageGroups: [
                { range: '18-25', count: 1 },
                { range: '26-40', count: 1 }
              ]
            },
            severity: isFatal ? 'Fatal' : ['Minor', 'Moderate', 'Severe'][Math.floor(Math.random() * 3)],
            weather: ['Clear', 'Rainy', 'Foggy'][Math.floor(Math.random() * 3)],
            roadCondition: ['Dry', 'Wet', 'Damaged'][Math.floor(Math.random() * 3)],
            description: `Accident at ${locationName} near ${policeStation}`,
            reportedBy: fieldOfficer._id,
            status: 'Verified',
            blackspot: blackspot._id
          });

          await accident.save();
          accidentIds.push(accident._id);
        }

        // Update blackspot with accident IDs
        blackspot.accidents = accidentIds;
        await blackspot.save();

        successCount++;
        console.log(`✅ Imported blackspot ${successCount}/${data.length}: ${locationName}`);

      } catch (error) {
        errorCount++;
        console.error(`❌ Error importing row ${i + 1}:`, error.message);
      }
    }

    console.log('\n📊 Import Summary:');
    console.log(`✅ Successfully imported: ${successCount} blackspots`);
    console.log(`❌ Failed: ${errorCount} records`);
    console.log(`📍 Total accidents created: ${successCount * 10} (sample data)`);

    process.exit(0);

  } catch (error) {
    console.error('❌ Import failed:', error);
    process.exit(1);
  }
};

// Get Excel file path from command line argument
const excelFilePath = process.argv[2];

if (!excelFilePath) {
  console.error('❌ Please provide Excel file path');
  console.log('Usage: node importBlackspots.js <path-to-excel-file>');
  process.exit(1);
}

importBlackspotData(excelFilePath);
