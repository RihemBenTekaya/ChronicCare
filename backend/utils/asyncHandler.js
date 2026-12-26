// Express 4 does not catch rejected promises of async handlers.
// This wrapper forwards any error to next() so the central error handler receives it.
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
