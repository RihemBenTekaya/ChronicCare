const mongoose = require('mongoose');
const { PATHOLOGIES } = require('../config/constants');

// Embedded sub-document: { min, max }. Both optional => fallback to the default thresholds.
const thresholdSchema = new mongoose.Schema({ min: Number, max: Number }, { _id: false });

const patientProfileSchema = new mongoose.Schema(
  {
    // 1:1 relation: "unique" guarantees one profile per user
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    pathology: { type: String, enum: PATHOLOGIES, default: 'other' },
    birthDate: { type: Date },
    thresholds: { glucose: thresholdSchema, systolic: thresholdSchema }, // personalized by the doctor
  },
  { timestamps: true }
);

module.exports = mongoose.model('PatientProfile', patientProfileSchema);
