const express = require('express');
const Subscriber = require('../models/Subscriber');
const { isEmail } = require('../utils/validation');
const { sendError } = require('../utils/http');

const router = express.Router();

// @route POST /api/subscribe
// @desc Handle newsletter subscription
// @access Public
router.post('/', async (req, res) => {
    const { email } = req.body || {};

    if (!isEmail(email)) {
        return res.status(400).json({ message: 'A valid email address is required' });
    }

    try {
        const existing = await Subscriber.findOne({ email });
        if (existing) return res.status(400).json({ message: 'Email is already subscribed' });

        await Subscriber.create({ email });
        return res.status(201).json({ message: 'Subscription successful' });
    } catch (error) {
        return sendError(res, error, 'Error subscribing');
    }
});

module.exports = router;
