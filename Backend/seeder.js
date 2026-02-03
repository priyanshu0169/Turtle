const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Products');
const User = require('./models/user');
const Cart = require('./models/Cart');
const products = require('./data/products');

dotenv.config();

const connectDB = require('./config/db');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI);

// Function to seed the database
const seedDatabase = async () => {
    try {
        // Clear existing data
        await Product.deleteMany();      
        await User.deleteMany();
        await Cart.deleteMany();
        // Create a default admin user
        const createdUser = await User.create({
            name: 'Admin User',
            email: 'admin@example.com',
            password: 'adminpassword',
            role: 'admin'
        });

        // Assign the admin user to all products
        const userID = createdUser.id;

        const sampleProducts = products.map(product => {
            return { ...product,user: userID };
        } );

        // Insert sample products into the database
        await Product.insertMany(sampleProducts);
        console.log('Database seeded successfully');
        process.exit();


    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();