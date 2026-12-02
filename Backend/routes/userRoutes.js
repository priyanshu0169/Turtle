const express = require('express');
const User = require('../models/user');
const jwt = require('jsonwebtoken'); // Add this line
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

// @route GET /api/admin/users
// @desc Get all users (Admin only)
// @access Private/Admin
router.get('/', protect, admin, async (req, res) => {
    try {
    let users = await User.find({});
    // Map users to include id field
    const usersWithId = users.map(user => ({
        id: user._id.toString(),
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
    }));
    res.json(usersWithId);
    } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Server error' });
    }
});

// Route to register a new user
// @route POST /api/users/register
// @desc Register a new user
// @access Public

router.post('/register', async (req, res) => {
    const { name, email, password} = req.body;  // Destructure user details from request body

    try {
        // Register user logic goes here
        let user = await User.findOne({ email });
        if (user) 
         return res.status(400).json({ message: 'User already exists' });
        
        user = new User({ name, email, password });     // Create new user instance
        await user.save();

       // Create JWT Payload
         const payload = {
            user: {
                id: user.id,
                role: user.role
            }
        };

        // Sign and return the token along with user info
        jwt.sign(
            payload, 
            process.env.JWT_SECRET,
            { expiresIn: '40000h' },
            (err, token) => {
                if (err) throw err;

                // Send the user and token in response 
                res.status(201).json({
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role: user.role
         },
         token,
            });
    }
);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});


// @route POST /api/users/login
// @desc Authenticate user and get token
// @access Public
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    
    try {
        // Find user by email
        let user = await User.findOne({ email });

        if (!user) { return res.status(400).json({ message: 'Invalid credentials' }); }
        const isMatch = await user.matchPassword(password);

        if (!isMatch) { return res.status(400).json({ message: 'Invalid credentials' }); }

         // Create JWT Payload
         const payload = {
            user: {
                id: user.id,
                role: user.role
            }
        };

        // Sign and return the token along with user info
        jwt.sign(
            payload, 
            process.env.JWT_SECRET,
            { expiresIn: '40h' },
            (err, token) => {
                if (err) throw err;

                // Send the user and token in response 
                res.json({
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role: user.role
         },
         token,
            });
    }
);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});


// @route GET /api/users/profile
// @desc Get logged-in user profile (Protected route)
// @access Private
router.get('/profile',protect, async (req, res) => {
    // In a real application, you would use middleware to verify the JWT token
    // and extract user information from it. Here, we assume the user is authenticated.
res.json({  user: req.user });
});

// @route DELETE /api/admin/users/:id
// @desc Delete a user (Admin only)
// @access Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if(user) {
        await user.deleteOne();
        res.json({ message: 'User deleted successfully', id: req.params.id });
    } else {
        res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
