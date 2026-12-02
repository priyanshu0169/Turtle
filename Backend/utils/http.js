const logger = require('./logger');

// Maps well-known Mongoose errors to client errors and logs everything else as a 500.
function sendError(res, error, context) {
  if (error && error.name === 'ValidationError') {
    const first = Object.values(error.errors || {})[0];
    return res.status(400).json({ message: first ? first.message : 'Invalid request' });
  }
  if (error && error.name === 'CastError') {
    return res.status(400).json({ message: `Invalid value for ${error.path}` });
  }
  if (error && error.code === 11000) {
    return res.status(409).json({ message: 'A record with these details already exists' });
  }
  logger.error(context, { error: error && error.message, stack: error && error.stack });
  return res.status(500).json({ message: 'Server error' });
}

module.exports = { sendError };
