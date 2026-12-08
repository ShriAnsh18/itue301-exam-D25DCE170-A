// Registered last. Always returns { success:false, message } and never a stack trace.
module.exports = function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  let status = err.status || 500;
  let message = err.message;

  if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON in request body';
  } else if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  } else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.code === 11000) {
    status = 409;
    message = 'That resource already exists';
  }

  if (status >= 500) {
    console.error(err); // full details stay in the server log only
    message = 'Internal server error';
  }

  res.status(status).json({ success: false, message });
};
