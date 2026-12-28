const mongoose = require('mongoose');

// N<->N relation: a program has many doctors and many patients,
// and a doctor/patient can belong to many programs. Stored as arrays of ObjectIds + ref.
const careProgramSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Program name is required'], unique: true, trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 1200, default: '' },
    doctors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    patients: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('CareProgram', careProgramSchema);
