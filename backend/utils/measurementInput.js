const HttpError = require('./httpError');
const { MEASUREMENT_TYPES, VALID_RANGES } = require('../config/constants');

// Validates and normalizes the body of a measurement (create or update)
function parseMeasurement({ type, value, measuredAt }) {
  if (!MEASUREMENT_TYPES.includes(type)) {
    throw new HttpError(400, `type must be one of: ${MEASUREMENT_TYPES.join(', ')}`);
  }

  const looksNumeric = typeof value === 'number' || (typeof value === 'string' && value.trim() !== '');
  const numeric = looksNumeric ? Number(value) : NaN;
  if (!Number.isFinite(numeric)) throw new HttpError(400, 'value must be a number');

  const { min, max } = VALID_RANGES[type];
  if (numeric < min || numeric > max) {
    throw new HttpError(400, `value for ${type} must be between ${min} and ${max}`);
  }

  let date = new Date();
  if (measuredAt) {
    date = new Date(measuredAt);
    if (Number.isNaN(date.getTime())) throw new HttpError(400, 'measuredAt is not a valid date');
    if (date.getTime() > Date.now() + 5 * 60 * 1000) throw new HttpError(400, 'measuredAt cannot be in the future');
  }

  return { type, value: numeric, measuredAt: date };
}

// Builds the Mongo filter for ?type=&from=&to= query params
function measurementFilter(patientId, { type, from, to }) {
  const filter = { patient: patientId };
  if (type) {
    if (!MEASUREMENT_TYPES.includes(type)) throw new HttpError(400, 'Invalid type filter');
    filter.type = type;
  }
  if (from || to) {
    filter.measuredAt = {};
    if (from) {
      const d = new Date(from);
      if (Number.isNaN(d.getTime())) throw new HttpError(400, 'Invalid from date');
      filter.measuredAt.$gte = d;
    }
    if (to) {
      const d = new Date(to);
      if (Number.isNaN(d.getTime())) throw new HttpError(400, 'Invalid to date');
      filter.measuredAt.$lte = d;
    }
  }
  return filter;
}

module.exports = { parseMeasurement, measurementFilter };
