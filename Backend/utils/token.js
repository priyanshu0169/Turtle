const jwt = require('jsonwebtoken');

// Same payload shape as before ({ user: { id, role } }) so existing tokens keep working.
function signToken(user) {
  return jwt.sign({ user: { id: user.id, role: user.role } }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  });
}

module.exports = { signToken };
