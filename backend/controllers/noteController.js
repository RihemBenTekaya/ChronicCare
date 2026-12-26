const DoctorNote = require('../models/DoctorNote');
const Measurement = require('../models/Measurement');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { canViewPatient } = require('../utils/access');

const cleanContent = (content) => {
  if (typeof content !== 'string' || !content.trim()) throw new HttpError(400, 'content is required');
  return content.trim();
};

// POST /api/notes   (doctor) body: { measurementId, content }
const createNote = asyncHandler(async (req, res) => {
  const { measurementId, content } = req.body;
  if (!measurementId) throw new HttpError(400, 'measurementId is required');
  const text = cleanContent(content);

  const measurement = await Measurement.findById(measurementId);
  if (!measurement) throw new HttpError(404, 'Measurement not found');
  if (!(await canViewPatient(req.user, measurement.patient))) {
    throw new HttpError(403, 'This patient is not in one of your care programs');
  }

  const note = await DoctorNote.create({ measurement: measurement._id, doctor: req.user._id, content: text });
  await note.populate('doctor', 'name');
  res.status(201).json(note);
});

// GET /api/measurements/:id/notes   (the patient who owns it, or his doctors)
const listNotesOfMeasurement = asyncHandler(async (req, res) => {
  const measurement = await Measurement.findById(req.params.id);
  if (!measurement) throw new HttpError(404, 'Measurement not found');
  if (!(await canViewPatient(req.user, measurement.patient))) throw new HttpError(403, 'Forbidden');

  const notes = await DoctorNote.find({ measurement: measurement._id }).sort({ createdAt: 1 }).populate('doctor', 'name');
  res.json(notes);
});

// PUT /api/notes/:id   (author only)
const updateNote = asyncHandler(async (req, res) => {
  const note = await DoctorNote.findById(req.params.id);
  if (!note) throw new HttpError(404, 'Note not found');
  if (!note.doctor.equals(req.user._id)) throw new HttpError(403, 'You can only edit your own notes');

  note.content = cleanContent(req.body.content);
  await note.save();
  await note.populate('doctor', 'name');
  res.json(note);
});

// DELETE /api/notes/:id   (author only)
const deleteNote = asyncHandler(async (req, res) => {
  const note = await DoctorNote.findById(req.params.id);
  if (!note) throw new HttpError(404, 'Note not found');
  if (!note.doctor.equals(req.user._id)) throw new HttpError(403, 'You can only delete your own notes');
  await note.deleteOne();
  res.status(204).send();
});

module.exports = { createNote, listNotesOfMeasurement, updateNote, deleteNote };
