const express = require('express');
const router = express.Router();
const Accident = require('../models/Accident.model');
const Blackspot = require('../models/Blackspot.model');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { checkAndUpdateBlackspots } = require('../utils/blackspot.utils');

// @route   GET /api/accidents
// @desc    Get all accidents (with filters and pagination)
// @access  Private (all authenticated users)
router.get('/', authenticate, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 50, 
      severity, 
      status,
      startDate,
      endDate,
      highway
    } = req.query;

    // Build query
    const query = {};
    
    if (severity) query.severity = severity;
    if (status) query.status = status;
    if (highway) query['highway.name'] = new RegExp(highway, 'i');
    
    if (startDate || endDate) {
      query.dateTime = {};
      if (startDate) query.dateTime.$gte = new Date(startDate);
      if (endDate) query.dateTime.$lte = new Date(endDate);
    }

    // For public users, only show verified accidents
    if (req.userRole === 'public') {
      query.status = 'Verified';
    }

    const accidents = await Accident.find(query)
      .populate('reportedBy', 'name email')
      .sort({ dateTime: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Accident.countDocuments(query);

    res.json({
      accidents,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalAccidents: count
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching accidents', error: error.message });
  }
});

// @route   GET /api/accidents/:id
// @desc    Get single accident by ID
// @access  Private
router.get('/:id', authenticate, async (req, res) => {
  try {
    const accident = await Accident.findById(req.params.id)
      .populate('reportedBy', 'name email phone employeeId')
      .populate('blackspot');

    if (!accident) {
      return res.status(404).json({ message: 'Accident not found' });
    }

    // Public users can only see verified accidents
    if (req.userRole === 'public' && accident.status !== 'Verified') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ accident });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching accident', error: error.message });
  }
});

// @route   POST /api/accidents
// @desc    Create new accident report
// @access  Private (field_officer, admin)
router.post('/', authenticate, authorize('field_officer', 'admin'), async (req, res) => {
  try {
    const {
      coordinates, // [longitude, latitude]
      address,
      highway,
      dateTime,
      vehiclesInvolved,
      totalVehicles,
      victims,
      severity,
      weather,
      roadCondition,
      description
    } = req.body;

    // Create new accident
    const accident = new Accident({
      location: {
        type: 'Point',
        coordinates: coordinates
      },
      address,
      highway,
      dateTime: dateTime || new Date(),
      vehiclesInvolved,
      totalVehicles,
      victims,
      severity,
      weather,
      roadCondition,
      description,
      reportedBy: req.userId,
      status: 'Pending'
    });

    await accident.save();

    // Populate reporter info
    await accident.populate('reportedBy', 'name email');

    // Check and update blackspots
    const io = req.app.get('io');
    await checkAndUpdateBlackspots(accident, io);

    // Emit real-time update via Socket.io
    io?.emit('new-accident', accident);

    res.status(201).json({
      message: 'Accident reported successfully',
      accident
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating accident report', error: error.message });
  }
});

// @route   PUT /api/accidents/:id
// @desc    Update accident
// @access  Private (admin, or field_officer who created it)
router.put('/:id', authenticate, authorize('field_officer', 'admin'), async (req, res) => {
  try {
    const accident = await Accident.findById(req.params.id);

    if (!accident) {
      return res.status(404).json({ message: 'Accident not found' });
    }

    // Field officers can only update their own reports
    if (req.userRole === 'field_officer' && accident.reportedBy.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Update allowed fields
    const allowedUpdates = [
      'address', 'highway', 'dateTime', 'vehiclesInvolved', 
      'totalVehicles', 'victims', 'severity', 'weather', 
      'roadCondition', 'description', 'status'
    ];

    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        accident[field] = req.body[field];
      }
    });

    await accident.save();

    // Emit real-time update
    const io = req.app.get('io');
    io?.emit('accident-updated', accident);

    res.json({
      message: 'Accident updated successfully',
      accident
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating accident', error: error.message });
  }
});

// @route   DELETE /api/accidents/:id
// @desc    Delete accident
// @access  Private (admin only)
router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const accident = await Accident.findByIdAndDelete(req.params.id);

    if (!accident) {
      return res.status(404).json({ message: 'Accident not found' });
    }

    // Remove from blackspot if associated
    if (accident.blackspot) {
      await Blackspot.findByIdAndUpdate(
        accident.blackspot,
        { 
          $pull: { accidents: accident._id },
          $inc: { accidentCount: -1 }
        }
      );
    }

    // Emit real-time update
    const io = req.app.get('io');
    io?.emit('accident-deleted', { id: accident._id });

    res.json({ message: 'Accident deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting accident', error: error.message });
  }
});

// @route   GET /api/accidents/nearby/:lng/:lat
// @desc    Get accidents near a location
// @access  Private
router.get('/nearby/:lng/:lat', authenticate, async (req, res) => {
  try {
    const { lng, lat } = req.params;
    const { radius = 5000 } = req.query; // Default 5km radius

    const accidents = await Accident.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseInt(radius)
        }
      }
    }).populate('reportedBy', 'name');

    res.json({ accidents, count: accidents.length });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching nearby accidents', error: error.message });
  }
});

module.exports = router;
