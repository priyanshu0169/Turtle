const jwt = require('jsonwebtoken');
const User = require('../models/user');
const router = require('../routes/userRoutes');

// Middleware to protect routes and verify JWT tokens
const protect = async (req, res, next) => {
    let token;
    if (
    req.headers.authorization && 
    req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            // Get token from header
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            req.user = await User.findById(decoded.user.id).select('-password');  // Exclude password field
            next();
        } catch (error) {
            console.error('Token verification failed:', error);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    } else {
        res.status(401).json({ message: 'Not authorized, no token provided' });
    }

};


// Middleware to check if user is admin role
const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'Forbidden: Admins only' });
    }
};



module.exports = { protect, admin };