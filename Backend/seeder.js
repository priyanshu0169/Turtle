// Seeds sample products and one admin account.
// WARNING: deletes every product, user and cart in the target database first.
//
//   SEED_ADMIN_PASSWORD=... npm run seed
//
// The admin password is never hard-coded: the repository is public, so any
// default credential here would be a known admin login.
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Products');
const User = require('./models/user');
const Cart = require('./models/Cart');
const products = require('./data/products');

dotenv.config({ quiet: true });

const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@example.com';
const adminPassword = process.env.SEED_ADMIN_PASSWORD;

const seedDatabase = async () => {
    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI is not set');
    }
    if (!adminPassword || adminPassword.length < 12) {
        throw new Error('Set SEED_ADMIN_PASSWORD (at least 12 characters) before seeding');
    }

    await mongoose.connect(process.env.MONGO_URI);

    // Clear existing data
    await Product.deleteMany();
    await User.deleteMany();
    await Cart.deleteMany();

    const createdUser = await User.create({
        name: 'Admin User',
        email: adminEmail,
        password: adminPassword,
        role: 'admin'
    });

    // Assign the admin user to all products
    const sampleProducts = products.map((product) => ({ ...product, user: createdUser.id }));
    await Product.insertMany(sampleProducts);

    console.log(`Database seeded: ${sampleProducts.length} products, admin ${adminEmail}`);
};

seedDatabase()
    .then(() => mongoose.disconnect())
    .catch(async (error) => {
        console.error('Error seeding database:', error.message);
        await mongoose.disconnect();
        process.exitCode = 1;
    });
