const mongoose = require('mongoose');

// 1:N relation: one measurement has many doctor notes
const doctorNoteSchema = new mongoose.Schema(
  {
    measurement: { type: mongoose.Schema.Types.ObjectId, ref: 'Measurement', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: [true, 'Note content is required'], trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DoctorNote', doctorNoteSchema);
