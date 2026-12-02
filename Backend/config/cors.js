// Builds cors() options from a comma-separated allow-list.
// With no list configured every origin is allowed, which matches the original
// behaviour and keeps local development simple.
function buildCorsOptions(rawOrigins = process.env.CORS_ORIGINS) {
  const allowed = (rawOrigins || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);

  if (allowed.length === 0) return { origin: true };

  return {
    origin(origin, callback) {
      // Requests without an Origin header (curl, server-to-server) are not CORS requests.
      if (!origin || allowed.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
  };
}

module.exports = { buildCorsOptions };
