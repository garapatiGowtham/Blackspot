const mongoose = require('mongoose');

const blackspotSchema = new mongoose.Schema({
  center: {
    type: {
      type: String,
      enum: ['Point'],
      required: true,
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  radius: {
    type: Number,
    default: 500, // 500 meters
    required: true
  },
  highway: {
    name: String,
    number: String
  },
  address: {
    type: String,
    trim: true
  },
  accidents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Accident'
  }],
  accidentCount: {
    type: Number,
    default: 0,
    min: 0
  },
  severity: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Low'
  },
  fatalities: {
    type: Number,
    default: 0
  },
  injuries: {
    type: Number,
    default: 0
  },
  dateRange: {
    firstAccident: Date,
    lastAccident: Date
  },
  isActive: {
    type: Boolean,
    default: true
  },
  statistics: {
    mostCommonVehicleType: String,
    mostCommonTimeOfDay: String, // Morning, Afternoon, Evening, Night
    mostCommonWeather: String,
    averageFatalitiesPerAccident: Number
  },
  interventions: [{
    type: {
      type: String,
      enum: ['Speed Limit', 'Warning Signs', 'Road Repair', 'Street Lighting', 'Traffic Signal', 'Other']
    },
    description: String,
    implementedDate: Date,
    implementedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }]
}, {
  timestamps: true
});

// Create geospatial index
blackspotSchema.index({ center: '2dsphere' });

// Index for efficient querying
blackspotSchema.index({ accidentCount: -1 });
blackspotSchema.index({ severity: 1 });
blackspotSchema.index({ isActive: 1 });

// Method to calculate severity based on accidents
blackspotSchema.methods.calculateSeverity = function() {
  const count = this.accidentCount;
  const fatalityRate = this.fatalities / Math.max(count, 1);
  
  if (count >= 20 || fatalityRate > 0.5) {
    this.severity = 'Critical';
  } else if (count >= 15 || fatalityRate > 0.3) {
    this.severity = 'High';
  } else if (count >= 10 || fatalityRate > 0.15) {
    this.severity = 'Medium';
  } else {
    this.severity = 'Low';
  }
};

module.exports = mongoose.model('Blackspot', blackspotSchema);
