const jwt = require('jsonwebtoken');
const User = require('../models/User');
const PatientProfile = require('../models/PatientProfile');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');

const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'user', inviteCode, pathology, birthDate } = req.body;
  if (!name || !email || !password) throw new HttpError(400, 'name, email and password are required');

  // Anyone can register as patient. Becoming a doctor requires the secret invite code.
  if (role === 'admin') {
    if (!process.env.DOCTOR_INVITE_CODE || inviteCode !== process.env.DOCTOR_INVITE_CODE) {
      throw new HttpError(403, 'Invalid doctor invite code');
    }
  } else if (role !== 'user') {
    throw new HttpError(400, 'role must be "user" or "admin"');
  }

  if (await User.findOne({ email: String(email).toLowerCase() })) throw new HttpError(409, 'Email already registered');

  const user = new User({ name, email, password, role });
  const profile = role === 'user' ? new PatientProfile({ user: user._id, pathology, birthDate }) : null;

  // Validate everything BEFORE saving anything, so we never create a user without his profile
  await user.validate();
  if (profile) await profile.validate();
  await user.save();
  if (profile) await profile.save();

  res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new HttpError(400, 'email and password are required');

  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
  // Same message for unknown email and wrong password: do not reveal which accounts exist
  if (!user || !(await user.comparePassword(password))) throw new HttpError(401, 'Invalid email or password');

  res.json({ token: signToken(user._id), user: publicUser(user) });
});

// GET /api/auth/me  (used by the front-end to restore a session)
const me = asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) });
});

module.exports = { register, login, me };
