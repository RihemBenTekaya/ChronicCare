const CareProgram = require('../models/CareProgram');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');

const idOf = (x) => String(x._id ?? x);

// Builds the JSON sent to the client. Patients only see how many patients a program has,
// never who they are (medical privacy): only doctors receive the populated patients list.
const toDto = (program, user) => {
  const obj = program.toObject();
  obj.patientsCount = obj.patients.length;
  obj.isMember = [...obj.doctors, ...obj.patients].some((m) => idOf(m) === String(user._id));
  if (user.role !== 'admin') delete obj.patients;
  return obj;
};

const loadProgram = (id, user) => {
  const query = CareProgram.findById(id).populate('doctors', 'name email');
  if (user.role === 'admin') query.populate('patients', 'name email');
  return query;
};

const assertProgramDoctor = (program, user) => {
  if (!program.doctors.some((d) => idOf(d) === String(user._id))) {
    throw new HttpError(403, 'Only a doctor of this program can do this');
  }
};

// GET /api/programs
const listPrograms = asyncHandler(async (req, res) => {
  const query = CareProgram.find().sort({ name: 1 }).populate('doctors', 'name email');
  if (req.user.role === 'admin') query.populate('patients', 'name email');
  const programs = await query;
  res.json(programs.map((p) => toDto(p, req.user)));
});

// GET /api/programs/:id
const getProgram = asyncHandler(async (req, res) => {
  const program = await loadProgram(req.params.id, req.user);
  if (!program) throw new HttpError(404, 'Program not found');
  res.json(toDto(program, req.user));
});

// POST /api/programs   (doctor)
const createProgram = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  if (!name) throw new HttpError(400, 'name is required');
  const program = await CareProgram.create({ name, description, doctors: [req.user._id] });
  const full = await loadProgram(program._id, req.user);
  res.status(201).json(toDto(full, req.user));
});

// PUT /api/programs/:id   (doctor of the program)
const updateProgram = asyncHandler(async (req, res) => {
  const program = await loadProgram(req.params.id, req.user);
  if (!program) throw new HttpError(404, 'Program not found');
  assertProgramDoctor(program, req.user);

  if (req.body.name !== undefined) program.name = req.body.name;
  if (req.body.description !== undefined) program.description = req.body.description;
  await program.save();
  res.json(toDto(program, req.user));
});

// DELETE /api/programs/:id   (doctor of the program)
const deleteProgram = asyncHandler(async (req, res) => {
  const program = await CareProgram.findById(req.params.id);
  if (!program) throw new HttpError(404, 'Program not found');
  assertProgramDoctor(program, req.user);
  await program.deleteOne();
  res.status(204).send();
});

// POST /api/programs/:id/join   (patient joins as patient, doctor joins as doctor)
// $addToSet = add only if not already present, so calling it twice is harmless
const joinProgram = asyncHandler(async (req, res) => {
  const field = req.user.role === 'admin' ? 'doctors' : 'patients';
  const updated = await CareProgram.findByIdAndUpdate(req.params.id, { $addToSet: { [field]: req.user._id } });
  if (!updated) throw new HttpError(404, 'Program not found');
  res.json(toDto(await loadProgram(req.params.id, req.user), req.user));
});

// POST /api/programs/:id/leave
const leaveProgram = asyncHandler(async (req, res) => {
  const field = req.user.role === 'admin' ? 'doctors' : 'patients';
  const updated = await CareProgram.findByIdAndUpdate(req.params.id, { $pull: { [field]: req.user._id } });
  if (!updated) throw new HttpError(404, 'Program not found');
  res.json(toDto(await loadProgram(req.params.id, req.user), req.user));
});

module.exports = { listPrograms, getProgram, createProgram, updateProgram, deleteProgram, joinProgram, leaveProgram };
