const mongoose = require('mongoose');
const logger = require('../utils/logger');

let pending = null;

// Connects once and reuses the connection. Serverless instances are reused between
// requests, so a failed attempt is forgotten and retried by the next request instead
// of killing the process (which previously turned every request into a crash).
async function connectDB(uri = process.env.MONGO_URI) {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!uri) throw new Error('MONGO_URI is not set');

  if (!pending) {
    pending = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 8000 })
      .then(() => {
        logger.info('MongoDB connected');
        return mongoose.connection;
      })
      .catch((error) => {
        pending = null;
        throw error;
      });
  }
  return pending;
}

const DB_STATES = ['disconnected', 'connected', 'connecting', 'disconnecting'];

function databaseState() {
  return DB_STATES[mongoose.connection.readyState] || 'unknown';
}

module.exports = connectDB;
module.exports.connectDB = connectDB;
module.exports.databaseState = databaseState;
