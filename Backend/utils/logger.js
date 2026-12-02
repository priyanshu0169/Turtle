// Minimal structured logger. Production writes one JSON object per line so that
// Vercel (or any log drain) can index fields; development stays human-readable.
const isProduction = () => process.env.NODE_ENV === 'production';

function write(level, message, fields = {}) {
  if (process.env.NODE_ENV === 'test' && level !== 'error') return;
  const stream = level === 'error' ? console.error : console.log;
  if (isProduction()) {
    stream(JSON.stringify({ level, time: new Date().toISOString(), message, ...fields }));
  } else {
    const extra = Object.keys(fields).length ? ` ${JSON.stringify(fields)}` : '';
    stream(`[${level}] ${message}${extra}`);
  }
}

module.exports = {
  info: (message, fields) => write('info', message, fields),
  warn: (message, fields) => write('warn', message, fields),
  error: (message, fields) => write('error', message, fields),
};
