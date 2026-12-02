// Shared harness: a throwaway in-memory MongoDB and an in-process Express app.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-validation-123';

const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { createApp } = require('../app');
const User = require('../models/user');
const Product = require('../models/Products');
const { signToken } = require('../utils/token');

let mongo;

async function startDatabase() {
  // The first launch can be slow (binary download, antivirus scanning on Windows).
  mongo = await MongoMemoryServer.create({ instance: { launchTimeout: 120000 } });
  await mongoose.connect(mongo.getUri());
}

async function stopDatabase() {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
}

async function clearDatabase() {
  const collections = await mongoose.connection.db.collections();
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
}

let counter = 0;

async function createUser(overrides = {}) {
  counter += 1;
  const user = await User.create({
    name: `User ${counter}`,
    email: `user${counter}@example.test`,
    password: 'correct-horse-battery',
    role: 'customer',
    ...overrides,
  });
  return { user, token: signToken(user) };
}

async function createProduct(owner, overrides = {}) {
  counter += 1;
  return Product.create({
    name: `Product ${counter}`,
    description: 'A test product',
    price: 25,
    countInStock: 10,
    sku: `SKU-${counter}`,
    category: 'Top Wear',
    sizes: ['S', 'M'],
    colors: ['Red'],
    collections: 'Test Collection',
    gender: 'Men',
    images: [{ url: 'https://example.test/image.jpg' }],
    user: owner._id,
    ...overrides,
  });
}

const auth = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = {
  request,
  createApp,
  startDatabase,
  stopDatabase,
  clearDatabase,
  createUser,
  createProduct,
  auth,
};
