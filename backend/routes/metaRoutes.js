const router = require('express').Router();
const { DEFAULT_THRESHOLDS, UNITS, MEASUREMENT_TYPES, PATHOLOGIES } = require('../config/constants');

// Public: lets the front-end build its forms and charts without hard-coding medical constants
router.get('/', (req, res) => {
  res.json({ measurementTypes: MEASUREMENT_TYPES, units: UNITS, defaultThresholds: DEFAULT_THRESHOLDS, pathologies: PATHOLOGIES });
});

module.exports = router;
