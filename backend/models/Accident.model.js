const mongoose = require('mongoose');

const accidentSchema = new mongoose.Schema({
  location: {
    type: {
      type: String,
      enum: ['Point'],
      required: true,
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: [true, 'Coordinates are required'],
      validate: {
        validator: function(coords) {
          return coords.length === 2 && 
                 coords[0] >= -180 && coords[0] <= 180 &&
                 coords[1] >= -90 && coords[1] <= 90;
        },
        message: 'Invalid coordinates'
      }
    }
  },
  address: {
    type: String,
    trim: true
  },
  highway: {
    name: String,
    number: String
  },
  dateTime: {
    type: Date,
    required: [true, 'Accident date and time is required'],
    default: Date.now
  },
  vehiclesInvolved: [{
    type: {
      type: String,
      enum: ['Car', 'Truck', 'Bus', 'Motorcycle', 'Bicycle', 'Pedestrian', 'Other'],
      required: true
    },
    count: {
      type: Number,
      default: 1,
      min: 1
    }
  }],
  totalVehicles: {
    type: Number,
    required: true,
    min: 1
  },
  victims: {
    total: {
      type: Number,
      required: true,
      min: 0
    },
    fatalities: {
      type: Number,
      required: true,
      min: 0
    },
    injuries: {
      type: Number,
      min: 0
    },
    ageGroups: [{
      range: {
        type: String,
        enum: ['0-17', '18-25', '26-40', '41-60', '60+'],
        required: true
      },
      count: {
        type: Number,
        required: true,
        min: 1
      }
    }]
  },
  severity: {
    type: String,
    enum: ['Minor', 'Moderate', 'Severe', 'Fatal'],
    required: true
  },
  weather: {
    type: String,
    enum: ['Clear', 'Rainy', 'Foggy', 'Stormy', 'Other']
  },
  roadCondition: {
    type: String,
    enum: ['Dry', 'Wet', 'Icy', 'Damaged', 'Under Construction']
  },
  description: {
    type: String,
    trim: true,
    maxlength: 1000
  },
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  images: [{
    url: String,
    uploadedAt: Date
  }],
  status: {
    type: String,
    enum: ['Pending', 'Verified', 'Resolved'],
    default: 'Pending'
  },
  blackspot: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Blackspot'
  }
}, {
  timestamps: true
});

// Create geospatial index for location-based queries
accidentSchema.index({ location: '2dsphere' });

// Index for efficient querying
accidentSchema.index({ dateTime: -1 });
accidentSchema.index({ severity: 1 });
accidentSchema.index({ status: 1 });
accidentSchema.index({ reportedBy: 1 });

module.exports = mongoose.model('Accident', accidentSchema);
