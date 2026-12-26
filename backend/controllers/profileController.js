const PatientProfile = require('../models/PatientProfile');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { PATHOLOGIES, MEASUREMENT_TYPES } = require('../config/constants');
const { getThreshold } = require('../utils/thresholds');

// Adds the thresholds really applied (custom or default) so the front-end can draw them on charts
const withEffectiveThresholds = (profile) => {
  const obj = profile.toObject();
  obj.effectiveThresholds = Object.fromEntries(MEASUREMENT_TYPES.map((t) => [t, getThreshold(profile, t)]));
  return obj;
};

// GET /api/profile/me   (patient)
const getMyProfile = asyncHandler(async (req, res) => {
  const profile = await PatientProfile.findOne({ user: req.user._id }).populate('user', 'name email');
  if (!profile) throw new HttpError(404, 'Profile not found');
  res.json(withEffectiveThresholds(profile));
});

// PUT /api/profile/me   (patient can edit pathology and birth date, NOT the thresholds)
const updateMyProfile = asyncHandler(async (req, res) => {
  const { pathology, birthDate } = req.body;
  if (pathology !== undefined && !PATHOLOGIES.includes(pathology)) {
    throw new HttpError(400, `pathology must be one of: ${PATHOLOGIES.join(', ')}`);
  }
  if (birthDate !== undefined && birthDate !== null && Number.isNaN(new Date(birthDate).getTime())) {
    throw new HttpError(400, 'birthDate is not a valid date');
  }

  const profile = await PatientProfile.findOne({ user: req.user._id });
  if (!profile) throw new HttpError(404, 'Profile not found');
  if (pathology !== undefined) profile.pathology = pathology;
  if (birthDate !== undefined) profile.birthDate = birthDate;
  await profile.save();
  await profile.populate('user', 'name email');

  res.json(withEffectiveThresholds(profile));
});

module.exports = { getMyProfile, updateMyProfile, withEffectiveThresholds };
