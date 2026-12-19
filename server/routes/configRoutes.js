
const express = require('express');
const Configuration = require('../models/Configuration');

const router = express.Router();

// POST: Save configuration
router.post('/', async (req, res) => {
  try {
    const { name, environment, variables } = req.body;

    if (!name || !environment || !Array.isArray(variables)) {
      return res.status(400).json({
        success: false,
        message: 'Name, environment and variables are required.'
      });
    }

    const allowedEnvironments = [
      'Production',
      'Development',
      'Staging'
    ];

    if (!allowedEnvironments.includes(environment)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid environment.'
      });
    }

    // Sanitize variables
    const safeVariables = variables.map(item => {
      const value = item.value;

      return {
        key: String(item.key || '').trim().toUpperCase(),

        isSet:
          value !== undefined &&
          value !== null &&
          String(value).trim() !== '',

        valueType:
          value === null
            ? 'null'
            : typeof value,

        isEnabled:
          ['TRUE', '1', 'YES'].includes(
            String(value).trim().toUpperCase()
          )
      };
    });

    if (safeVariables.some(item => !item.key)) {
      return res.status(400).json({
        success: false,
        message: 'Every variable must have a key.'
      });
    }

    const configuration = await Configuration.create({
      name,
      environment,
      variables: safeVariables
    });

    return res.status(201).json({
      success: true,
      message: 'Configuration saved successfully.',
      data: configuration
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// GET: All configurations
router.get('/', async (req, res) => {
  try {
    const configurations = await Configuration.find()
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: configurations.length,
      data: configurations
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// GET: Single configuration
router.get('/:id', async (req, res) => {
  try {
    const configuration = await Configuration.findById(req.params.id);

    if (!configuration) {
      return res.status(404).json({
        success: false,
        message: 'Configuration not found.'
      });
    }

    return res.status(200).json({
      success: true,
      data: configuration
    });

  } catch (error) {
    return res.status(400).json({
      success: false,
      message: 'Invalid configuration ID.'
    });
  }
});

module.exports = router;
