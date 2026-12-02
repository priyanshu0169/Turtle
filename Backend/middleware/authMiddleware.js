const jwt = require('jsonwebtoken');
const User = require('../models/user');

function bearerToken(req) {
  const header = req.headers.authorization;
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

// Resolves the user behind a token, or null when the token is invalid or the
// account no longer exists.
async function userFromToken(token) {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const id = decoded && decoded.user && decoded.user.id;
    if (!id) return null;
    return await User.findById(id).select('-password');
  } catch {
    return null;
  }
}

// Requires a valid bearer token for an existing user.
const protect = async (req, res, next) => {
  const token = bearerToken(req);
  if (!token) return res.status(401).json({ message: 'Not authorized, no token provided' });

  const user = await userFromToken(token);
  if (!user) return res.status(401).json({ message: 'Not authorized, token failed' });

  req.user = user;
  return next();
};

// Attaches req.user when a token is present; guests pass through.
// A token that is present but invalid is rejected rather than silently ignored.
const optionalAuth = async (req, res, next) => {
  const token = bearerToken(req);
  if (!token) return next();

  const user = await userFromToken(token);
  if (!user) return res.status(401).json({ message: 'Not authorized, token failed' });

  req.user = user;
  return next();
};

// Must run after protect.
const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  return res.status(403).json({ message: 'Forbidden: Admins only' });
};

module.exports = { protect, optionalAuth, admin };
