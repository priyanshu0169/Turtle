const mongoose = require('mongoose');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isNonEmptyString = (value, maxLength = 200) =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength;

const isEmail = (value) => typeof value === 'string' && value.length <= 254 && EMAIL_PATTERN.test(value);

const isObjectId = (value) =>
  (typeof value === 'string' && /^[a-f\d]{24}$/i.test(value)) || value instanceof mongoose.Types.ObjectId;

// Escapes user input before it is used inside a MongoDB $regex.
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Whole number of items between min and max, or null.
function parseQuantity(value, { min = 1, max = 99 } = {}) {
  const quantity = Number(value);
  return Number.isInteger(quantity) && quantity >= min && quantity <= max ? quantity : null;
}

// router.param handler: rejects malformed ids before they reach Mongoose.
function validateIdParam(req, res, next, id) {
  if (!isObjectId(id)) return res.status(400).json({ message: 'Invalid id' });
  return next();
}

module.exports = { isNonEmptyString, isEmail, isObjectId, escapeRegex, parseQuantity, validateIdParam };
