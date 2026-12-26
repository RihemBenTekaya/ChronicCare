const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');

// "Sentinel" middleware: expects the header  Authorization: Bearer <token>
const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) throw new HttpError(401, 'Not authorized: token missing');

  const token = header.split(' ')[1];
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET); // checks signature + expiration
  } catch {
    throw new HttpError(401, 'Not authorized: invalid or expired token');
  }

  const user = await User.findById(decoded.id); // password excluded thanks to select:false
  if (!user) throw new HttpError(401, 'Not authorized: user no longer exists');

  req.user = user; // available in every following middleware/controller
  next();
});

// Role guard, must be used AFTER protect. Usage: restrictTo('admin')
const restrictTo = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(new HttpError(403, 'Forbidden: you do not have permission for this action'));
  }
  next();
};

module.exports = { protect, restrictTo };
