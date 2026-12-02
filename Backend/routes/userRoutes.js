const express = require('express');
const User = require('../models/user');
const { protect, admin } = require('../middleware/authMiddleware');
const { isEmail, isNonEmptyString, validateIdParam } = require('../utils/validation');
const { signToken } = require('../utils/token');
const { sendError } = require('../utils/http');

const router = express.Router();
router.param('id', validateIdParam);

const MIN_PASSWORD_LENGTH = 6;

const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email, role: user.role });

// @route GET /api/users
// @desc Get all users
// @access Private/Admin
router.get('/', protect, admin, async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        return res.json(
            users.map((user) => ({
                id: user._id.toString(),
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt,
            }))
        );
    } catch (error) {
        return sendError(res, error, 'Error fetching users');
    }
});

// @route POST /api/users/register
// @desc Register a new customer account
// @access Public
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body || {};

    if (!isNonEmptyString(name, 100)) return res.status(400).json({ message: 'Name is required' });
    if (!isEmail(email)) return res.status(400).json({ message: 'A valid email address is required' });
    if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH || password.length > 128) {
        return res.status(400).json({ message: `Password must be ${MIN_PASSWORD_LENGTH} to 128 characters` });
    }

    try {
        const existing = await User.findOne({ email });
        if (existing) return res.status(400).json({ message: 'User already exists' });

        // role is deliberately not taken from the request: new accounts are customers.
        const user = new User({ name, email, password });
        await user.save();

        return res.status(201).json({ user: publicUser(user), token: signToken(user) });
    } catch (error) {
        return sendError(res, error, 'Error registering user');
    }
});

// @route POST /api/users/login
// @desc Authenticate user and get token
// @access Public
router.post('/login', async (req, res) => {
    const { email, password } = req.body || {};

    // Rejecting non-strings also blocks operator injection such as {"email": {"$ne": null}}.
    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
        return res.status(400).json({ message: 'Invalid credentials' });
    }

    try {
        const user = await User.findOne({ email });
        if (!user || !(await user.matchPassword(password))) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        return res.json({ user: publicUser(user), token: signToken(user) });
    } catch (error) {
        return sendError(res, error, 'Error logging in');
    }
});

// @route GET /api/users/profile
// @desc Get logged-in user profile
// @access Private
router.get('/profile', protect, (req, res) => {
    res.json({ user: req.user });
});

// @route DELETE /api/users/:id
// @desc Delete a user
// @access Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        await user.deleteOne();
        return res.json({ message: 'User deleted successfully', id: req.params.id });
    } catch (error) {
        return sendError(res, error, 'Error deleting user');
    }
});

module.exports = router;
