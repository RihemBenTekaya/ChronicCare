// Single place for all medical/business constants.
// NOTE: these default thresholds are demo values, not medical advice.
const DEFAULT_THRESHOLDS = {
  glucose: { min: 0.7, max: 1.26 }, // g/L (fasting)
  systolic: { min: 90, max: 140 },  // mmHg
};

// Physiologically plausible input range, used to reject typos (e.g. 1200 instead of 1.2)
const VALID_RANGES = {
  glucose: { min: 0.1, max: 10 },
  systolic: { min: 40, max: 300 },
};

const UNITS = { glucose: 'g/L', systolic: 'mmHg' };

// Adding a new measurement type = add it to the three objects above.
const MEASUREMENT_TYPES = Object.keys(DEFAULT_THRESHOLDS);

const PATHOLOGIES = ['diabetes', 'hypertension', 'ckd', 'other'];

module.exports = { DEFAULT_THRESHOLDS, VALID_RANGES, UNITS, MEASUREMENT_TYPES, PATHOLOGIES };
