const express = require('express');
const User = require('../models/user');
const { protect, admin } = require('../middleware/authMiddleware');
const { isEmail, isNonEmptyString, validateIdParam } = require('../utils/validation');
const { sendError } = require('../utils/http');

const router = express.Router();
router.param('id', validateIdParam);
router.use(protect, admin);

const ROLES = ['customer', 'admin'];

// @route GET /api/admin/users
// @desc Get all users
// @access Private/Admin
router.get('/', async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        return res.json(users);
    } catch (error) {
        return sendError(res, error, 'Error fetching users');
    }
});

// @route POST /api/admin/users
// @desc Add a new user
// @access Private/Admin
router.post('/', async (req, res) => {
    const { name, email, password, role } = req.body || {};

    if (!isNonEmptyString(name, 100)) return res.status(400).json({ message: 'Name is required' });
    if (!isEmail(email)) return res.status(400).json({ message: 'A valid email address is required' });
    if (typeof password !== 'string' || password.length < 6 || password.length > 128) {
        return res.status(400).json({ message: 'Password must be 6 to 128 characters' });
    }
    if (role !== undefined && !ROLES.includes(role)) {
        return res.status(400).json({ message: `Role must be one of: ${ROLES.join(', ')}` });
    }

    try {
        const existing = await User.findOne({ email });
        if (existing) return res.status(400).json({ message: 'User already exists' });

        const user = new User({ name, email, password, role: role || 'customer' });
        await user.save();
        return res.status(201).json({ message: 'User created successfully', user });
    } catch (error) {
        return sendError(res, error, 'Error creating user');
    }
});

// @route PUT /api/admin/users/:id
// @desc Update a user's name, email or role
// @access Private/Admin
router.put('/:id', async (req, res) => {
    const { name, email, role } = req.body || {};

    if (name !== undefined && !isNonEmptyString(name, 100)) return res.status(400).json({ message: 'Invalid name' });
    if (email !== undefined && !isEmail(email)) return res.status(400).json({ message: 'Invalid email address' });
    if (role !== undefined && !ROLES.includes(role)) {
        return res.status(400).json({ message: `Role must be one of: ${ROLES.join(', ')}` });
    }

    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.name = name || user.name;
        user.email = email || user.email;
        user.role = role || user.role;

        const updatedUser = await user.save();
        return res.json({ message: 'User updated successfully', user: updatedUser });
    } catch (error) {
        return sendError(res, error, 'Error updating user');
    }
});

// @route DELETE /api/admin/users/:id
// @desc Delete a user
// @access Private/Admin
router.delete('/:id', async (req, res) => {
    if (req.params.id === req.user.id) {
        return res.status(400).json({ message: 'You cannot delete your own account' });
    }
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        await user.deleteOne();
        return res.json({ message: 'User deleted successfully' });
    } catch (error) {
        return sendError(res, error, 'Error deleting user');
    }
});

module.exports = router;
