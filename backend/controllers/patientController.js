const CareProgram = require('../models/CareProgram');
const PatientProfile = require('../models/PatientProfile');
const Measurement = require('../models/Measurement');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { MEASUREMENT_TYPES } = require('../config/constants');
const { isAbnormal, riskLevel } = require('../utils/thresholds');
const { doctorFollowsPatient } = require('../utils/access');
const { measurementFilter } = require('../utils/measurementInput');
const { withEffectiveThresholds } = require('./profileController');

const ensureFollowed = async (doctor, patientId) => {
  if (!(await doctorFollowsPatient(doctor._id, patientId))) {
    throw new HttpError(403, 'This patient is not in one of your care programs');
  }
};

// GET /api/patients?risk=high|warning|normal   (doctor) - the doctor dashboard
const listPatients = asyncHandler(async (req, res) => {
  const { risk } = req.query;
  if (risk && !['high', 'warning', 'normal'].includes(risk)) throw new HttpError(400, 'Invalid risk filter');

  // 1) programs of this doctor, with their patients loaded thanks to populate()
  const programs = await CareProgram.find({ doctors: req.user._id }).populate('patients', 'name email');

  // 2) one entry per patient, remembering in which programs he is
  const byPatient = new Map();
  for (const program of programs) {
    for (const patient of program.patients) {
      const key = String(patient._id);
      if (!byPatient.has(key)) byPatient.set(key, { patient, programs: [] });
      byPatient.get(key).programs.push(program.name);
    }
  }
  const ids = [...byPatient.values()].map((e) => e.patient._id);

  // 3) profiles + measurements of all these patients, in 2 queries (not 1 per patient)
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [profiles, measurements] = await Promise.all([
    PatientProfile.find({ user: { $in: ids } }).lean(),
    Measurement.find({ patient: { $in: ids } }).select('patient measuredAt isAbnormal').lean(),
  ]);

  // 4) per patient: date of the last measurement + number of abnormal ones in the last 7 days
  const statsOf = new Map();
  for (const m of measurements) {
    const key = String(m.patient);
    const s = statsOf.get(key) || { lastMeasurementAt: null, abnormalLast7Days: 0 };
    if (!s.lastMeasurementAt || m.measuredAt > s.lastMeasurementAt) s.lastMeasurementAt = m.measuredAt;
    if (m.isAbnormal && m.measuredAt >= since) s.abnormalLast7Days += 1;
    statsOf.set(key, s);
  }
  const profileOf = new Map(profiles.map((p) => [String(p.user), p]));

  let rows = [...byPatient.entries()].map(([key, { patient, programs: names }]) => {
    const s = statsOf.get(key);
    const abnormalLast7Days = s?.abnormalLast7Days ?? 0;
    return {
      id: patient._id,
      name: patient.name,
      email: patient.email,
      pathology: profileOf.get(key)?.pathology ?? 'other',
      programs: names,
      lastMeasurementAt: s?.lastMeasurementAt ?? null,
      abnormalLast7Days,
      riskLevel: riskLevel(abnormalLast7Days),
    };
  });

  if (risk) rows = rows.filter((r) => r.riskLevel === risk);
  rows.sort((a, b) => b.abnormalLast7Days - a.abnormalLast7Days); // most worrying first
  res.json(rows);
});

// GET /api/patients/:id   (doctor)
const getPatient = asyncHandler(async (req, res) => {
  await ensureFollowed(req.user, req.params.id);
  const profile = await PatientProfile.findOne({ user: req.params.id }).populate('user', 'name email');
  if (!profile) throw new HttpError(404, 'Patient not found');
  res.json(withEffectiveThresholds(profile));
});

// GET /api/patients/:id/measurements?type=&from=&to=   (doctor)
const getPatientMeasurements = asyncHandler(async (req, res) => {
  await ensureFollowed(req.user, req.params.id);
  const filter = measurementFilter(req.params.id, req.query);
  res.json(await Measurement.find(filter).sort({ measuredAt: 1 }));
});

// PUT /api/patients/:id/thresholds   (doctor)
// body example: { "glucose": { "min": 0.7, "max": 1.4 }, "systolic": null }   (null = back to default)
const updateThresholds = asyncHandler(async (req, res) => {
  await ensureFollowed(req.user, req.params.id);
  const profile = await PatientProfile.findOne({ user: req.params.id });
  if (!profile) throw new HttpError(404, 'Patient not found');

  for (const type of MEASUREMENT_TYPES) {
    const t = req.body[type];
    if (t === undefined) continue;
    if (t === null) {
      profile.set(`thresholds.${type}`, undefined);
      continue;
    }
    const min = Number(t.min);
    const max = Number(t.max);
    if (!Number.isFinite(min) || !Number.isFinite(max) || min >= max) {
      throw new HttpError(400, `${type}: min and max must be numbers with min < max`);
    }
    profile.set(`thresholds.${type}`, { min, max });
  }
  await profile.save();

  // Old measurements must be judged with the NEW thresholds, otherwise their flags would be stale
  const measurements = await Measurement.find({ patient: req.params.id });
  const ops = measurements.map((m) => ({
    updateOne: { filter: { _id: m._id }, update: { isAbnormal: isAbnormal(m.type, m.value, profile) } },
  }));
  if (ops.length) await Measurement.bulkWrite(ops);

  await profile.populate('user', 'name email');
  res.json(withEffectiveThresholds(profile));
});

module.exports = { listPatients, getPatient, getPatientMeasurements, updateThresholds };
