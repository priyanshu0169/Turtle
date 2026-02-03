const express = require('express');
const Checkout = require('../models/Checkout');
const Cart = require('../models/Cart');
const Product = require('../models/Products');
const Order = require('../models/Order');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// @route POST /api/checkout
// @desc Create a new checkout session
// @access Private
router.post('/', protect, async (req, res) => {
    const { checkoutItems, shippingAddress, paymentMethod, totalPrice } = req.body;

    if (!checkoutItems || checkoutItems.length === 0) {
        return res.status(400).json({ message: 'No items in checkout' });
    }

    try {
        const newCheckout = await Checkout.create({
            user: req.user.id,
            checkoutItems,
            shippingAddress,
            paymentMethod,
            totalPrice,
            paymentStatus: 'Pending',
            isPaid: false,
        });

        res.status(201).json(newCheckout);
    } catch (error) {
        console.error('Error creating checkout session:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route PUT /api/checkout/:id/pay
// @desc Update checkout to mark as paid
// @access Private
router.put('/:id/pay', protect, async (req, res) => {
    const { paymentStatus, paymentDetails } = req.body;

    try {
        const checkout = await Checkout.findById(req.params.id);

        if (!checkout) {
            return res.status(404).json({ message: 'Checkout session not found' });
        }

        if (paymentStatus === 'paid') {
            checkout.isPaid = true;
            checkout.paymentStatus = paymentStatus;
            checkout.paymentDetails = paymentDetails;
            checkout.paidAt = Date.now();

            await checkout.save();

            return res.status(200).json({
                message: 'Payment successful',
                checkout,
            });
        } else {
            return res.status(400).json({ message: 'Invalid payment status' });
        }
    } catch (error) {
        console.error('Error updating payment status:', error);
        res.status(500).json({ message: 'Server error' });
    }
}); // ✅ MISSING CLOSING BRACE FIXED HERE

// @route POST /api/checkout/:id/finalize
// @desc Finalize checkout and create order
// @access Private
router.post('/:id/finalize', protect, async (req, res) => {
    try {
        const checkout = await Checkout.findById(req.params.id);

        if (!checkout) {
            return res.status(404).json({ message: 'Checkout session not found' });
        }

        if (checkout.isFinalized) {
            return res.status(400).json({ message: 'Checkout already finalized' });
        }

        if (!checkout.isPaid) {
            return res.status(400).json({ message: 'Checkout not paid yet' });
        }

        const finalOrder = await Order.create({
            user: checkout.user,
            orderItems: checkout.checkoutItems,
            shippingAddress: checkout.shippingAddress,
            paymentMethod: checkout.paymentMethod,
            totalPrice: checkout.totalPrice,
            isPaid: true,
            paidAt: checkout.paidAt,
            isDelivered: false,
            paymentStatus: 'Paid',
            paymentDetails: checkout.paymentDetails,
        });

        checkout.isFinalized = true;
        checkout.finalizedAt = Date.now();
        await checkout.save();

        await Cart.findOneAndDelete({ user: checkout.user });

        res.status(201).json({
            message: 'Checkout finalized and order created',
            order: finalOrder,
        });
    } catch (error) {
        console.error('Error finalizing checkout:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
