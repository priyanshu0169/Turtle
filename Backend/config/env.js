const logger = require('../utils/logger');

const REQUIRED = ['MONGO_URI', 'JWT_SECRET'];

// Fail fast on missing configuration instead of failing later on the first request.
function validateEnv(env = process.env) {
  const missing = REQUIRED.filter((name) => !env[name] || !env[name].trim());
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  if (env.JWT_SECRET.length < 32) {
    logger.warn('JWT_SECRET is shorter than 32 characters; use a long random value');
  }
  if (env.NODE_ENV === 'production' && !env.CORS_ORIGINS) {
    logger.warn('CORS_ORIGINS is not set; the API accepts requests from any origin');
  }
  const cloudinary = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'];
  if (cloudinary.some((name) => !env[name])) {
    logger.warn('Cloudinary is not fully configured; image uploads will fail');
  }
}

module.exports = { validateEnv };
