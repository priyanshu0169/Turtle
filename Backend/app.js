const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');

const { connectDB, databaseState } = require('./config/db');
const { buildCorsOptions } = require('./config/cors');
const logger = require('./utils/logger');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const checkoutRoutes = require('./routes/checkoutRoutes');
const orderRoutes = require('./routes/orderRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const subscribeRoutes = require('./routes/subscribeRoutes');
const adminRoutes = require('./routes/adminRoutes');
const productAdminRoutes = require('./routes/productAdminRoutes');
const adminOrderRoutes = require('./routes/adminOrderRoutes');

// Makes sure MongoDB is reachable before a route touches it, and answers 503
// quickly when it is not instead of letting each query time out.
async function ensureDatabase(req, res, next) {
  try {
    await connectDB();
    return next();
  } catch (error) {
    logger.error('Database unavailable', { error: error.message });
    return res.status(503).json({ message: 'Service temporarily unavailable' });
  }
}

/**
 * Builds the Express application without connecting to MongoDB or listening on a port,
 * so tests can drive it in-process.
 * @param {{ authRateLimit?: number, corsOrigins?: string }} [options]
 */
function createApp(options = {}) {
  const app = express();

  // Vercel and most hosts sit behind one proxy; needed for correct client IPs in rate limiting.
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(cors(buildCorsOptions(options.corsOrigins ?? process.env.CORS_ORIGINS)));
  app.use(express.json({ limit: '100kb' }));

  app.get('/', (req, res) => {
    res.send('Backend server is running');
  });

  app.get('/api/health', async (req, res) => {
    try {
      await connectDB();
    } catch {
      // Reported through the database state below.
    }
    const database = databaseState();
    const healthy = database === 'connected';
    res.status(healthy ? 200 : 503).json({
      status: healthy ? 'ok' : 'degraded',
      database,
      uptimeSeconds: Math.round(process.uptime()),
    });
  });

  // Brute-force protection for credential endpoints. In-memory, so on serverless
  // it limits per instance rather than globally.
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: options.authRateLimit ?? 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many attempts, please try again later' },
  });
  app.use(['/api/users/login', '/api/users/register'], authLimiter);

  app.use('/api', ensureDatabase);

  app.use('/api/users', userRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/cart', cartRoutes);
  app.use('/api/checkout', checkoutRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/upload', uploadRoutes);
  app.use('/api/subscribe', subscribeRoutes);

  app.use('/api/admin/users', adminRoutes);
  app.use('/api/admin/products', productAdminRoutes);
  app.use('/api/admin/orders', adminOrderRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
