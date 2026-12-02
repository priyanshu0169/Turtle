const express = require('express');
const Checkout = require('../models/Checkout');
const Cart = require('../models/Cart');
const Product = require('../models/Products');
const Order = require('../models/Order');
const { protect } = require('../middleware/authMiddleware');
const { isNonEmptyString, isObjectId, parseQuantity, validateIdParam } = require('../utils/validation');
const { sendError } = require('../utils/http');

const router = express.Router();
router.param('id', validateIdParam);

const MAX_ITEMS = 50;
const roundMoney = (value) => Math.round(value * 100) / 100;

// Loads a checkout that belongs to the signed-in user. Another user's checkout is
// reported as not found so ids cannot be probed.
async function findOwnCheckout(req, res) {
    const checkout = await Checkout.findById(req.params.id);
    if (!checkout || !checkout.user.equals(req.user._id)) {
        res.status(404).json({ message: 'Checkout session not found' });
        return null;
    }
    return checkout;
}

// @route POST /api/checkout
// @desc Create a new checkout session. Item prices and the total are taken from the
//       catalogue, never from the request body.
// @access Private
router.post('/', protect, async (req, res) => {
    const { checkoutItems, shippingAddress, paymentMethod } = req.body || {};

    if (!Array.isArray(checkoutItems) || checkoutItems.length === 0) {
        return res.status(400).json({ message: 'No items in checkout' });
    }
    if (checkoutItems.length > MAX_ITEMS) {
        return res.status(400).json({ message: `A checkout can hold at most ${MAX_ITEMS} lines` });
    }
    if (!isNonEmptyString(paymentMethod, 50)) {
        return res.status(400).json({ message: 'Payment method is required' });
    }
    if (!shippingAddress || typeof shippingAddress !== 'object' || Array.isArray(shippingAddress)) {
        return res.status(400).json({ message: 'Shipping address is required' });
    }

    const lines = [];
    for (const item of checkoutItems) {
        const productId = item && String(item.productId);
        const quantity = item && parseQuantity(item.quantity);
        if (!isObjectId(productId) || quantity === null) {
            return res.status(400).json({ message: 'Each item needs a valid product and a quantity from 1 to 99' });
        }
        lines.push({ productId, quantity, size: item.size, color: item.color, image: item.image });
    }

    try {
        const ids = [...new Set(lines.map((line) => line.productId))];
        const products = await Product.find({ _id: { $in: ids } });
        const byId = new Map(products.map((product) => [product._id.toString(), product]));

        const items = [];
        for (const line of lines) {
            const product = byId.get(line.productId);
            if (!product) {
                return res.status(400).json({ message: 'A product in your basket is no longer available' });
            }
            items.push({
                productId: product._id,
                name: product.name,
                image: product.images?.[0]?.url || line.image,
                price: product.price,
                quantity: line.quantity,
                size: line.size,
                color: line.color,
            });
        }

        const totalPrice = roundMoney(items.reduce((sum, item) => sum + item.price * item.quantity, 0));

        const newCheckout = await Checkout.create({
            user: req.user._id,
            checkoutItems: items,
            shippingAddress,
            paymentMethod,
            totalPrice,
            paymentStatus: 'Pending',
            isPaid: false,
        });

        return res.status(201).json(newCheckout);
    } catch (error) {
        return sendError(res, error, 'Error creating checkout session');
    }
});

// @route PUT /api/checkout/:id/pay
// @desc Record the client-reported payment result.
//       NOTE: the PayPal capture is not verified server-side (see README, Known limitations).
// @access Private (owner)
router.put('/:id/pay', protect, async (req, res) => {
    const { paymentStatus, paymentDetails } = req.body || {};

    try {
        const checkout = await findOwnCheckout(req, res);
        if (!checkout) return undefined;

        if (checkout.isPaid) {
            return res.status(400).json({ message: 'Checkout already paid' });
        }
        if (paymentStatus !== 'paid') {
            return res.status(400).json({ message: 'Invalid payment status' });
        }

        checkout.isPaid = true;
        checkout.paymentStatus = paymentStatus;
        checkout.paymentDetails = paymentDetails;
        checkout.paidAt = Date.now();
        await checkout.save();

        return res.status(200).json({ message: 'Payment successful', checkout });
    } catch (error) {
        return sendError(res, error, 'Error updating payment status');
    }
});

// @route POST /api/checkout/:id/finalize
// @desc Finalize checkout and create order
// @access Private (owner)
router.post('/:id/finalize', protect, async (req, res) => {
    try {
        const checkout = await findOwnCheckout(req, res);
        if (!checkout) return undefined;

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

        return res.status(201).json({ message: 'Checkout finalized and order created', order: finalOrder });
    } catch (error) {
        return sendError(res, error, 'Error finalizing checkout');
    }
});

module.exports = router;
