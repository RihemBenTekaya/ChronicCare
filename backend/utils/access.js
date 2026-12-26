const CareProgram = require('../models/CareProgram');

// A doctor may only access patients that share at least one care program with him
async function doctorFollowsPatient(doctorId, patientId) {
  const program = await CareProgram.exists({ doctors: doctorId, patients: patientId });
  return Boolean(program);
}

// Patient: only himself. Doctor: only his own patients. Used for measurements and notes.
async function canViewPatient(user, patientId) {
  if (user._id.equals(patientId)) return true;
  if (user.role === 'admin') return doctorFollowsPatient(user._id, patientId);
  return false;
}

module.exports = { doctorFollowsPatient, canViewPatient };
