const express = require('express');
const Order = require('../models/Order');
const { protect, admin } = require('../middleware/authMiddleware');
const { validateIdParam } = require('../utils/validation');
const { sendError } = require('../utils/http');

const router = express.Router();
router.param('id', validateIdParam);
router.use(protect, admin);

const STATUSES = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];

// @route GET /api/admin/orders
// @desc Get all orders, newest first
// @access Private/Admin
router.get('/', async (req, res) => {
    try {
        const orders = await Order.find({}).populate('user', 'name email').sort({ createdAt: -1 });
        return res.json(orders);
    } catch (error) {
        return sendError(res, error, 'Error fetching all orders');
    }
});

// @route PUT /api/admin/orders/:id
// @desc Update order status
// @access Private/Admin
router.put('/:id', async (req, res) => {
    const { status } = req.body || {};
    if (status !== undefined && !STATUSES.includes(status)) {
        return res.status(400).json({ message: `Status must be one of: ${STATUSES.join(', ')}` });
    }

    try {
        const order = await Order.findById(req.params.id).populate('user', 'name');
        if (!order) return res.status(404).json({ message: 'Order not found' });

        order.status = status || order.status;
        if (status === 'Delivered') {
            order.isDelivered = true;
            order.deliveredAt = Date.now();
        }

        const updatedOrder = await order.save();
        return res.json({ message: 'Order updated successfully', order: updatedOrder });
    } catch (error) {
        return sendError(res, error, 'Error updating order');
    }
});

// @route DELETE /api/admin/orders/:id
// @desc Delete an order
// @access Private/Admin
router.delete('/:id', async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: 'Order not found' });

        await order.deleteOne();
        return res.json({ message: 'Order deleted successfully' });
    } catch (error) {
        return sendError(res, error, 'Error deleting order');
    }
});

module.exports = router;
