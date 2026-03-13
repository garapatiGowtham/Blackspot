const express = require('express');
const router = express.Router();
const XLSX = require('xlsx');
const Accident = require('../models/Accident.model');
const Blackspot = require('../models/Blackspot.model');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// @route   GET /api/export/accidents
// @desc    Export accidents data to XLSX
// @access  Private (admin only)
router.get('/accidents', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { startDate, endDate, severity, status } = req.query;

    // Build query
    const query = {};
    if (severity) query.severity = severity;
    if (status) query.status = status;
    if (startDate || endDate) {
      query.dateTime = {};
      if (startDate) query.dateTime.$gte = new Date(startDate);
      if (endDate) query.dateTime.$lte = new Date(endDate);
    }

    // Fetch accidents
    const accidents = await Accident.find(query)
      .populate('reportedBy', 'name email employeeId')
      .populate('blackspot', 'address')
      .sort({ dateTime: -1 })
      .lean();

    // Prepare data for Excel
    const excelData = accidents.map(accident => ({
      'Accident ID': accident._id.toString(),
      'Date & Time': new Date(accident.dateTime).toLocaleString(),
      'Latitude': accident.location.coordinates[1],
      'Longitude': accident.location.coordinates[0],
      'Address': accident.address || 'N/A',
      'Highway Name': accident.highway?.name || 'N/A',
      'Highway Number': accident.highway?.number || 'N/A',
      'Total Vehicles': accident.totalVehicles,
      'Vehicle Types': accident.vehiclesInvolved.map(v => `${v.type} (${v.count})`).join(', '),
      'Total Victims': accident.victims.total,
      'Fatalities': accident.victims.fatalities,
      'Injuries': accident.victims.injuries || 0,
      'Severity': accident.severity,
      'Weather': accident.weather || 'N/A',
      'Road Condition': accident.roadCondition || 'N/A',
      'Description': accident.description || 'N/A',
      'Reported By': accident.reportedBy?.name || 'N/A',
      'Reporter Email': accident.reportedBy?.email || 'N/A',
      'Employee ID': accident.reportedBy?.employeeId || 'N/A',
      'Status': accident.status,
      'Blackspot': accident.blackspot?.address || 'Not in blackspot',
      'Created At': new Date(accident.createdAt).toLocaleString()
    }));

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelData);

    // Set column widths
    const wscols = [
      { wch: 25 }, // Accident ID
      { wch: 20 }, // Date & Time
      { wch: 12 }, // Latitude
      { wch: 12 }, // Longitude
      { wch: 40 }, // Address
      { wch: 20 }, // Highway Name
      { wch: 15 }, // Highway Number
      { wch: 15 }, // Total Vehicles
      { wch: 30 }, // Vehicle Types
      { wch: 12 }, // Total Victims
      { wch: 10 }, // Fatalities
      { wch: 10 }, // Injuries
      { wch: 10 }, // Severity
      { wch: 15 }, // Weather
      { wch: 20 }, // Road Condition
      { wch: 50 }, // Description
      { wch: 20 }, // Reported By
      { wch: 25 }, // Reporter Email
      { wch: 15 }, // Employee ID
      { wch: 10 }, // Status
      { wch: 40 }, // Blackspot
      { wch: 20 }  // Created At
    ];
    ws['!cols'] = wscols;

    XLSX.utils.book_append_sheet(wb, ws, 'Accidents');

    // Generate buffer
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    // Set headers
    const filename = `accidents_export_${new Date().toISOString().split('T')[0]}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    res.send(buffer);
  } catch (error) {
    res.status(500).json({ message: 'Error exporting accidents', error: error.message });
  }
});

// @route   GET /api/export/blackspots
// @desc    Export blackspots data to XLSX
// @access  Private (admin only)
router.get('/blackspots', authenticate, authorize('admin'), async (req, res) => {
  try {
    const blackspots = await Blackspot.find()
      .populate('accidents')
      .sort({ accidentCount: -1 })
      .lean();

    // Prepare data for Excel
    const excelData = blackspots.map(blackspot => ({
      'Blackspot ID': blackspot._id.toString(),
      'Latitude': blackspot.center.coordinates[1],
      'Longitude': blackspot.center.coordinates[0],
      'Radius (meters)': blackspot.radius,
      'Address': blackspot.address || 'N/A',
      'Highway Name': blackspot.highway?.name || 'N/A',
      'Highway Number': blackspot.highway?.number || 'N/A',
      'Accident Count': blackspot.accidentCount,
      'Severity': blackspot.severity,
      'Total Fatalities': blackspot.fatalities,
      'Total Injuries': blackspot.injuries,
      'First Accident': blackspot.dateRange?.firstAccident 
        ? new Date(blackspot.dateRange.firstAccident).toLocaleString() 
        : 'N/A',
      'Last Accident': blackspot.dateRange?.lastAccident 
        ? new Date(blackspot.dateRange.lastAccident).toLocaleString() 
        : 'N/A',
      'Most Common Vehicle': blackspot.statistics?.mostCommonVehicleType || 'N/A',
      'Most Common Weather': blackspot.statistics?.mostCommonWeather || 'N/A',
      'Interventions': blackspot.interventions.length,
      'Is Active': blackspot.isActive ? 'Yes' : 'No',
      'Created At': new Date(blackspot.createdAt).toLocaleString()
    }));

    // Create workbook
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelData);

    // Set column widths
    const wscols = [
      { wch: 25 }, // Blackspot ID
      { wch: 12 }, // Latitude
      { wch: 12 }, // Longitude
      { wch: 15 }, // Radius
      { wch: 40 }, // Address
      { wch: 20 }, // Highway Name
      { wch: 15 }, // Highway Number
      { wch: 15 }, // Accident Count
      { wch: 10 }, // Severity
      { wch: 15 }, // Total Fatalities
      { wch: 15 }, // Total Injuries
      { wch: 20 }, // First Accident
      { wch: 20 }, // Last Accident
      { wch: 20 }, // Most Common Vehicle
      { wch: 20 }, // Most Common Weather
      { wch: 15 }, // Interventions
      { wch: 10 }, // Is Active
      { wch: 20 }  // Created At
    ];
    ws['!cols'] = wscols;

    XLSX.utils.book_append_sheet(wb, ws, 'Blackspots');

    // Generate buffer
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    // Set headers
    const filename = `blackspots_export_${new Date().toISOString().split('T')[0]}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    res.send(buffer);
  } catch (error) {
    res.status(500).json({ message: 'Error exporting blackspots', error: error.message });
  }
});

// @route   GET /api/export/comprehensive
// @desc    Export comprehensive report with multiple sheets
// @access  Private (admin only)
router.get('/comprehensive', authenticate, authorize('admin'), async (req, res) => {
  try {
    // Fetch all data
    const accidents = await Accident.find()
      .populate('reportedBy', 'name email')
      .sort({ dateTime: -1 })
      .lean();

    const blackspots = await Blackspot.find()
      .sort({ accidentCount: -1 })
      .lean();

    // Create workbook
    const wb = XLSX.utils.book_new();

    // Accidents sheet
    const accidentsData = accidents.map(accident => ({
      'Date': new Date(accident.dateTime).toLocaleDateString(),
      'Time': new Date(accident.dateTime).toLocaleTimeString(),
      'Location': accident.address || `${accident.location.coordinates[1]}, ${accident.location.coordinates[0]}`,
      'Vehicles': accident.totalVehicles,
      'Victims': accident.victims.total,
      'Fatalities': accident.victims.fatalities,
      'Severity': accident.severity,
      'Status': accident.status
    }));
    const wsAccidents = XLSX.utils.json_to_sheet(accidentsData);
    XLSX.utils.book_append_sheet(wb, wsAccidents, 'Accidents');

    // Blackspots sheet
    const blackspotsData = blackspots.map(blackspot => ({
      'Location': blackspot.address || `${blackspot.center.coordinates[1]}, ${blackspot.center.coordinates[0]}`,
      'Accidents': blackspot.accidentCount,
      'Severity': blackspot.severity,
      'Fatalities': blackspot.fatalities,
      'Injuries': blackspot.injuries,
      'Status': blackspot.isActive ? 'Active' : 'Inactive'
    }));
    const wsBlackspots = XLSX.utils.json_to_sheet(blackspotsData);
    XLSX.utils.book_append_sheet(wb, wsBlackspots, 'Blackspots');

    // Summary sheet
    const summary = [{
      'Metric': 'Total Accidents',
      'Value': accidents.length
    }, {
      'Metric': 'Total Blackspots',
      'Value': blackspots.length
    }, {
      'Metric': 'Total Fatalities',
      'Value': accidents.reduce((sum, a) => sum + a.victims.fatalities, 0)
    }, {
      'Metric': 'Active Blackspots',
      'Value': blackspots.filter(b => b.isActive).length
    }];
    const wsSummary = XLSX.utils.json_to_sheet(summary);
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');

    // Generate buffer
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    // Set headers
    const filename = `comprehensive_report_${new Date().toISOString().split('T')[0]}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    res.send(buffer);
  } catch (error) {
    res.status(500).json({ message: 'Error generating comprehensive report', error: error.message });
  }
});

module.exports = router;
