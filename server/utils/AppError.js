// Error with an HTTP status; the global error handler turns it into JSON.
class AppError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}
module.exports = AppError;
