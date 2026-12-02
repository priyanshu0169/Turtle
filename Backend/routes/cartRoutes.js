const express = require("express");
const Cart = require("../models/Cart");
const Product = require("../models/Products");
const { protect, optionalAuth } = require("../middleware/authMiddleware");
const { isObjectId, parseQuantity } = require("../utils/validation");
const { sendError } = require("../utils/http");

const router = express.Router();

// Signed-in shoppers are identified by their token, never by a userId sent in the
// request, so one customer cannot read or change another customer's cart.
// Guests are identified by the guestId the storefront generates.
function resolveOwner(req, res) {
  const source = (req.method === "GET" ? req.query : req.body) || {};
  const guestId = typeof source.guestId === "string" && source.guestId ? source.guestId : undefined;

  if (req.user) return { userId: req.user._id, guestId };
  if (source.userId) {
    res.status(401).json({ message: "Sign in again to access your cart" });
    return null;
  }
  return { userId: undefined, guestId };
}

const getCart = async (userId, guestId) => {
  if (userId) return Cart.findOne({ user: userId });
  if (guestId) return Cart.findOne({ guestId });
  return null;
};

const sameLine = (item, productId, size, color) =>
  item.productId.toString() === String(productId) &&
  item.size === size &&
  (item.color || "") === (color || "");

const recalculateTotal = (cart) => {
  cart.totalPrice = cart.products.reduce((acc, item) => acc + item.price * item.quantity, 0);
};

// @route POST /api/cart
// @desc Add item to cart (sets the quantity when the line already exists)
// @access Public (guest) or Private (token)
router.post("/", optionalAuth, async (req, res) => {
  const owner = resolveOwner(req, res);
  if (!owner) return undefined;
  const { productId, quantity, size, color } = req.body || {};

  if (!isObjectId(productId)) return res.status(400).json({ message: "Invalid product id" });
  const qty = parseQuantity(quantity);
  if (qty === null) return res.status(400).json({ message: "Quantity must be a whole number from 1 to 99" });

  try {
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const cart = await getCart(owner.userId, owner.guestId);

    if (cart) {
      const productIndex = cart.products.findIndex((p) => sameLine(p, productId, size, color));
      if (productIndex > -1) {
        cart.products[productIndex].quantity = qty;
      } else {
        cart.products.push({
          productId,
          name: product.name,
          image: product.images?.[0]?.url,
          price: product.price,
          size,
          color,
          quantity: qty,
        });
      }
      recalculateTotal(cart);
      await cart.save();
      return res.status(200).json(cart);
    }

    const newCart = await Cart.create({
      user: owner.userId,
      guestId: owner.guestId || `guest_${Date.now()}`,
      products: [
        {
          productId,
          name: product.name,
          image: product.images?.[0]?.url,
          price: product.price,
          size,
          color,
          quantity: qty,
        },
      ],
      totalPrice: product.price * qty,
    });

    return res.status(201).json(newCart);
  } catch (error) {
    return sendError(res, error, "Error adding to cart");
  }
});

// @route PUT /api/cart
// @desc Update cart item quantity (0 removes the line)
// @access Public (guest) or Private (token)
router.put("/", optionalAuth, async (req, res) => {
  const owner = resolveOwner(req, res);
  if (!owner) return undefined;
  const { productId, quantity, size, color } = req.body || {};

  const qty = parseQuantity(quantity, { min: 0 });
  if (qty === null) return res.status(400).json({ message: "Quantity must be a whole number from 0 to 99" });

  try {
    const cart = await getCart(owner.userId, owner.guestId);
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const productIndex = cart.products.findIndex((p) => sameLine(p, productId, size, color));
    if (productIndex === -1) return res.status(404).json({ message: "Product not found in cart" });

    if (qty > 0) {
      cart.products[productIndex].quantity = qty;
    } else {
      cart.products.splice(productIndex, 1);
    }

    recalculateTotal(cart);
    await cart.save();
    return res.status(200).json(cart);
  } catch (error) {
    return sendError(res, error, "Error updating cart");
  }
});

// @route DELETE /api/cart
// @desc Remove product from cart
// @access Public (guest) or Private (token)
router.delete("/", optionalAuth, async (req, res) => {
  const owner = resolveOwner(req, res);
  if (!owner) return undefined;
  const { productId, size, color } = req.body || {};

  try {
    const cart = await getCart(owner.userId, owner.guestId);
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const productIndex = cart.products.findIndex((p) => sameLine(p, productId, size, color));
    if (productIndex === -1) return res.status(404).json({ message: "Product not found in cart" });

    cart.products.splice(productIndex, 1);
    recalculateTotal(cart);
    await cart.save();
    return res.status(200).json(cart);
  } catch (error) {
    return sendError(res, error, "Error removing from cart");
  }
});

// @route GET /api/cart
// @desc Get cart
// @access Public (guest) or Private (token)
router.get("/", optionalAuth, async (req, res) => {
  const owner = resolveOwner(req, res);
  if (!owner) return undefined;

  try {
    const cart = await getCart(owner.userId, owner.guestId);
    if (!cart) return res.status(404).json({ message: "Cart not found" });
    return res.json(cart);
  } catch (error) {
    return sendError(res, error, "Error fetching cart");
  }
});

// @route POST /api/cart/merge
// @desc Merge guest cart into user cart
// @access Private
router.post("/merge", protect, async (req, res) => {
  const { guestId } = req.body || {};
  const userId = req.user._id;

  try {
    const guestCart = typeof guestId === "string" && guestId ? await Cart.findOne({ guestId }) : null;
    const userCart = await Cart.findOne({ user: userId });

    if (!guestCart && userCart) return res.status(200).json(userCart);
    if (!guestCart) return res.status(404).json({ message: "Guest cart not found" });

    // A guestId that already belongs to another account is not a guest cart.
    if (guestCart.user && guestCart.user.toString() !== userId.toString()) {
      return res.status(404).json({ message: "Guest cart not found" });
    }

    if (userCart) {
      if (guestCart._id.equals(userCart._id)) return res.status(200).json(userCart);

      guestCart.products.forEach((guestItem) => {
        const index = userCart.products.findIndex((p) =>
          sameLine(p, guestItem.productId, guestItem.size, guestItem.color)
        );
        if (index > -1) {
          userCart.products[index].quantity += guestItem.quantity;
        } else {
          userCart.products.push(guestItem);
        }
      });

      recalculateTotal(userCart);
      await userCart.save();
      await Cart.findByIdAndDelete(guestCart._id);
      return res.status(200).json(userCart);
    }

    // No user cart: the guest cart becomes the user's cart.
    guestCart.user = userId;
    guestCart.guestId = undefined;
    await guestCart.save();
    return res.status(200).json(guestCart);
  } catch (error) {
    return sendError(res, error, "Error merging carts");
  }
});

module.exports = router;
