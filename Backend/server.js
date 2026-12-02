// Entry point for local development and for Vercel (see vercel.json).
require('dotenv').config({ quiet: true });

const { validateEnv } = require('./config/env');
const { connectDB } = require('./config/db');
const { createApp } = require('./app');
const logger = require('./utils/logger');

validateEnv();

const app = createApp();

// Connect eagerly so the first request is fast. A failure is logged, not fatal:
// requests answer 503 and the next one retries the connection.
connectDB().catch((error) => {
  logger.error('MongoDB connection failed', { error: error.message });
});

const PORT = process.env.PORT || 9000;

app.listen(PORT, () => {
  logger.info(`Server is running on http://localhost:${PORT}`);
});
