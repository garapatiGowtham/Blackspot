const express = require('express');
const router = express.Router();
const Blackspot = require('../models/Blackspot.model');
const Accident = require('../models/Accident.model');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// @route   GET /api/blackspots
// @desc    Get all blackspots
// @access  Private
router.get('/', authenticate, async (req, res) => {
  try {
    const { severity, isActive, limit = 1000 } = req.query;

    const query = {};
    
    // Only filter by isActive if explicitly provided
    if (isActive !== undefined) {
      query.isActive = isActive === 'true' || isActive === true;
    }
    
    if (severity) query.severity = severity;

    const blackspots = await Blackspot.find(query)
      .populate('accidents', 'dateTime severity fatalities')
      .sort({ accidentCount: -1 })
      .limit(parseInt(limit));

    res.json({ blackspots, count: blackspots.length });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching blackspots', error: error.message });
  }
});

// @route   GET /api/blackspots/map/all
// @desc    Get all blackspots for map display (lightweight)
// @access  Private
router.get('/map/all', authenticate, async (req, res) => {
  try {
    const blackspots = await Blackspot.find({ isActive: true })
      .select('center radius highway address accidentCount severity fatalities injuries')
      .lean();

    res.json({ blackspots });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching blackspots for map', error: error.message });
  }
});

// @route   POST /api/blackspots/:id/interventions
// @desc    Add intervention to blackspot
// @access  Private (admin only)
router.post('/:id/interventions', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { type, description, implementedDate } = req.body;

    const blackspot = await Blackspot.findById(req.params.id);
    
    if (!blackspot) {
      return res.status(404).json({ message: 'Blackspot not found' });
    }

    blackspot.interventions.push({
      type,
      description,
      implementedDate: implementedDate || new Date(),
      implementedBy: req.userId
    });

    await blackspot.save();

    // Emit real-time update
    const io = req.app.get('io');
    io?.emit('blackspot-updated', blackspot);

    res.json({
      message: 'Intervention added successfully',
      blackspot
    });
  } catch (error) {
    res.status(500).json({ message: 'Error adding intervention', error: error.message });
  }
});

// @route   GET /api/blackspots/statistics/summary
// @desc    Get blackspot statistics summary
// @access  Private (admin, field_officer)
router.get('/statistics/summary', authenticate, authorize('admin', 'field_officer'), async (req, res) => {
  try {
    const totalBlackspots = await Blackspot.countDocuments({ isActive: true });
    
    const severityCounts = await Blackspot.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$severity', count: { $sum: 1 } } }
    ]);

    const totalAccidentsInBlackspots = await Blackspot.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, total: { $sum: '$accidentCount' } } }
    ]);

    const totalFatalities = await Blackspot.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, total: { $sum: '$fatalities' } } }
    ]);

    const criticalBlackspots = await Blackspot.find({ 
      isActive: true, 
      severity: 'Critical' 
    }).select('center highway address accidentCount fatalities');

    res.json({
      summary: {
        totalBlackspots,
        severityBreakdown: severityCounts,
        totalAccidentsInBlackspots: totalAccidentsInBlackspots[0]?.total || 0,
        totalFatalities: totalFatalities[0]?.total || 0,
        criticalBlackspots
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching statistics', error: error.message });
  }
});

// @route   PUT /api/blackspots/:id/deactivate
// @desc    Deactivate a blackspot
// @access  Private (admin only)
router.put('/:id/deactivate', authenticate, authorize('admin'), async (req, res) => {
  try {
    const blackspot = await Blackspot.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!blackspot) {
      return res.status(404).json({ message: 'Blackspot not found' });
    }

    // Emit real-time update
    const io = req.app.get('io');
    io?.emit('blackspot-deactivated', { id: blackspot._id });

    res.json({
      message: 'Blackspot deactivated successfully',
      blackspot
    });
  } catch (error) {
    res.status(500).json({ message: 'Error deactivating blackspot', error: error.message });
  }
});

// @route   GET /api/blackspots/:id
// @desc    Get single blackspot with all accidents
// @access  Private
router.get('/:id', authenticate, async (req, res) => {
  try {
    const blackspot = await Blackspot.findById(req.params.id)
      .populate({
        path: 'accidents',
        populate: { path: 'reportedBy', select: 'name email' }
      })
      .populate('interventions.implementedBy', 'name');

    if (!blackspot) {
      return res.status(404).json({ message: 'Blackspot not found' });
    }

    res.json({ blackspot });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching blackspot', error: error.message });
  }
});

module.exports = router;
