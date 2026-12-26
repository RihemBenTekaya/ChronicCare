const Measurement = require('../models/Measurement');
const PatientProfile = require('../models/PatientProfile');
const DoctorNote = require('../models/DoctorNote');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { isAbnormal } = require('../utils/thresholds');
const { parseMeasurement, measurementFilter } = require('../utils/measurementInput');

// POST /api/measurements   (patient)
const createMeasurement = asyncHandler(async (req, res) => {
  const data = parseMeasurement(req.body);
  const profile = await PatientProfile.findOne({ user: req.user._id }).lean();

  const measurement = await Measurement.create({
    ...data,
    patient: req.user._id, // taken from the token, never from the body
    isAbnormal: isAbnormal(data.type, data.value, profile), // the "automatic alert"
  });
  res.status(201).json(measurement);
});

// GET /api/measurements/me?type=&from=&to=   (patient) - oldest first, ready for a chart
const getMyMeasurements = asyncHandler(async (req, res) => {
  const filter = measurementFilter(req.user._id, req.query);
  const measurements = await Measurement.find(filter).sort({ measuredAt: 1 });
  res.json(measurements);
});

// PUT /api/measurements/:id   (owner only)
const updateMeasurement = asyncHandler(async (req, res) => {
  const measurement = await Measurement.findById(req.params.id);
  if (!measurement) throw new HttpError(404, 'Measurement not found');
  if (!measurement.patient.equals(req.user._id)) throw new HttpError(403, 'You can only edit your own measurements');

  const data = parseMeasurement({
    type: measurement.type, // the type cannot change
    value: req.body.value ?? measurement.value,
    measuredAt: req.body.measuredAt ?? measurement.measuredAt,
  });
  const profile = await PatientProfile.findOne({ user: req.user._id }).lean();

  measurement.value = data.value;
  measurement.measuredAt = data.measuredAt;
  measurement.isAbnormal = isAbnormal(data.type, data.value, profile);
  await measurement.save();
  res.json(measurement);
});

// DELETE /api/measurements/:id   (owner only)
const deleteMeasurement = asyncHandler(async (req, res) => {
  const measurement = await Measurement.findById(req.params.id);
  if (!measurement) throw new HttpError(404, 'Measurement not found');
  if (!measurement.patient.equals(req.user._id)) throw new HttpError(403, 'You can only delete your own measurements');

  await DoctorNote.deleteMany({ measurement: measurement._id }); // no orphan notes
  await measurement.deleteOne();
  res.status(204).send();
});

module.exports = { createMeasurement, getMyMeasurements, updateMeasurement, deleteMeasurement };
