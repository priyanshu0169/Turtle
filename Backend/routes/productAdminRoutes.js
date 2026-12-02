const express = require("express");
const Product = require("../models/Products");
const { protect, admin } = require("../middleware/authMiddleware");
const { sendError } = require("../utils/http");

const router = express.Router();

// @route GET /api/admin/products
// @desc Get all products, including unpublished ones
// @access Private/Admin
router.get("/", protect, admin, async (req, res) => {
  try {
    const products = await Product.find({});
    return res.json(products);
  } catch (error) {
    return sendError(res, error, "Error fetching admin products");
  }
});

module.exports = router;
