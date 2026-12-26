const { DEFAULT_THRESHOLDS } = require('../config/constants');

// Personalized threshold of the patient if the doctor set one, otherwise the default one
function getThreshold(profile, type) {
  const custom = profile?.thresholds?.[type] || {};
  const def = DEFAULT_THRESHOLDS[type];
  return { min: custom.min ?? def.min, max: custom.max ?? def.max };
}

function isAbnormal(type, value, profile) {
  const { min, max } = getThreshold(profile, type);
  return value < min || value > max;
}

// Risk is derived from the number of abnormal measurements in the last 7 days
function riskLevel(abnormalCount) {
  if (abnormalCount >= 3) return 'high';
  if (abnormalCount >= 1) return 'warning';
  return 'normal';
}

module.exports = { getThreshold, isAbnormal, riskLevel };
