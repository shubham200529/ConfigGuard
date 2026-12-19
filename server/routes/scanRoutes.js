
const express = require('express');
const mongoose = require('mongoose');

const Configuration = require('../models/Configuration');
const Scan = require('../models/Scan');
const Vulnerability = require('../models/Vulnerability');

const scanConfiguration = require('../services/scanService');

const router = express.Router();

// POST: Run security scan
router.post('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Validate configuration ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid configuration ID.'
      });
    }

    // Find configuration
    const configuration = await Configuration.findById(id);

    if (!configuration) {
      return res.status(404).json({
        success: false,
        message: 'Configuration not found.'
      });
    }

    // Validate custom required keys
    const customRequiredKeys = req.body?.requiredKeys || [];

    if (
      !Array.isArray(customRequiredKeys) ||
      customRequiredKeys.some(key => typeof key !== 'string')
    ) {
      return res.status(400).json({
        success: false,
        message: 'requiredKeys must be an array of strings.'
      });
    }

    if (customRequiredKeys.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Too many required keys.'
      });
    }

    // Run security scan
    const result = scanConfiguration(
      configuration,
      customRequiredKeys
    );

    // Save scan report
    const scan = await Scan.create({
      configuration: configuration._id,
      ...result
    });

    // Convert detected issues into vulnerability records
    let vulnerabilities = [];

    if (result.issues.length > 0) {
      const vulnerabilityData = result.issues.map(issue => ({
        configuration: configuration._id,
        scan: scan._id,
        type: issue.type,
        severity: issue.severity,
        key: issue.key,
        message: issue.message,
        status: 'Open'
      }));

      // Save vulnerabilities in MongoDB
      vulnerabilities = await Vulnerability.insertMany(
        vulnerabilityData
      );
    }

    // Return complete scan report
    return res.status(201).json({
      success: true,
      message: 'Security scan completed successfully.',
      data: {
        scan,
        vulnerabilities,
        vulnerabilityCount: vulnerabilities.length
      }
    });

  } catch (error) {
    console.error('Security Scan Error:', error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// GET: All scan history
router.get('/', async (req, res) => {
  try {
    const scans = await Scan.find()
      .populate('configuration', 'name environment')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: scans.length,
      data: scans
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// GET: Individual scan report
router.get('/:scanId', async (req, res) => {
  try {
    const { scanId } = req.params;

    if (!mongoose.isValidObjectId(scanId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid scan ID.'
      });
    }

    const scan = await Scan.findById(scanId)
      .populate('configuration', 'name environment');

    if (!scan) {
      return res.status(404).json({
        success: false,
        message: 'Scan report not found.'
      });
    }

    return res.status(200).json({
      success: true,
      data: scan
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
