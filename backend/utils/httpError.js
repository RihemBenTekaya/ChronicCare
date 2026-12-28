// Error carrying an HTTP status. Thrown in controllers, converted to JSON by middlewares/errorHandler.js
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

module.exports = HttpError;
