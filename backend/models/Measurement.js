const mongoose = require('mongoose');
const { MEASUREMENT_TYPES } = require('../config/constants');

// 1:N relation: one patient (User) has many measurements
const measurementSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: MEASUREMENT_TYPES, required: true },
    value: { type: Number, required: [true, 'Value is required'] },
    measuredAt: { type: Date, default: Date.now },
    isAbnormal: { type: Boolean, default: false }, // computed by the server, never trusted from the client
  },
  { timestamps: true }
);

// Speeds up "all measurements of a patient sorted by date"
measurementSchema.index({ patient: 1, measuredAt: -1 });

module.exports = mongoose.model('Measurement', measurementSchema);
