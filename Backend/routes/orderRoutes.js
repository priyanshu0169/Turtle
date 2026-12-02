const express = require('express');
const Order = require('../models/Order');
const { protect } = require('../middleware/authMiddleware');
const { validateIdParam } = require('../utils/validation');
const { sendError } = require('../utils/http');

const router = express.Router();
router.param('id', validateIdParam);

// @route GET /api/orders/my-orders
// @desc Get logged in user's orders, most recent first
// @access Private
router.get('/my-orders', protect, async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        return res.json(orders);
    } catch (error) {
        return sendError(res, error, 'Error fetching user orders');
    }
});

// @route GET /api/orders/:id
// @desc Get order details by ID
// @access Private (owner or admin)
router.get('/:id', protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate('user', 'name email');
        const ownerId = order && (order.user?._id ?? order.user);
        const allowed = order && (req.user.role === 'admin' || (ownerId && ownerId.equals(req.user._id)));

        // Someone else's order is reported as missing so ids cannot be probed.
        if (!allowed) return res.status(404).json({ message: 'Order not found' });

        return res.json(order);
    } catch (error) {
        return sendError(res, error, 'Error fetching order details');
    }
});

module.exports = router;
