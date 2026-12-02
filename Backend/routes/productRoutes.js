const express = require('express');
const Product = require('../models/Products');
const { protect, admin } = require('../middleware/authMiddleware');
const { escapeRegex, validateIdParam } = require('../utils/validation');
const { sendError } = require('../utils/http');

const router = express.Router();
router.param('id', validateIdParam);

const EDITABLE_FIELDS = [
    'name', 'description', 'price', 'discountPrice', 'countInStock', 'category', 'brand',
    'sizes', 'colors', 'collections', 'material', 'gender', 'images', 'isFeatured',
    'isPublished', 'tags', 'dimensions', 'weight', 'sku',
];

const MAX_PAGE_SIZE = 100;

// Query values must be plain strings; repeated parameters (?a=1&a=2) arrive as arrays.
const queryString = (value) => (typeof value === 'string' && value.trim() ? value.trim() : undefined);
const csv = (value) => value.split(',').map((part) => part.trim()).filter(Boolean);

// @route POST /api/products
// @desc Create a new product
// @access Private/Admin
router.post('/', protect, admin, async (req, res) => {
    const body = req.body || {};
    try {
        const data = {};
        for (const field of EDITABLE_FIELDS) {
            if (body[field] !== undefined) data[field] = body[field];
        }
        const product = new Product({ ...data, user: req.user._id });
        const createdProduct = await product.save();
        return res.status(201).json(createdProduct);
    } catch (error) {
        return sendError(res, error, 'Error creating product');
    }
});

// @route PUT /api/products/:id
// @desc Update a product. Only fields present in the body change, so values such as
//       countInStock: 0 or isFeatured: false can be set (|| previously ignored them).
// @access Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
    const body = req.body || {};
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });

        for (const field of EDITABLE_FIELDS) {
            if (body[field] !== undefined && body[field] !== null && body[field] !== '') {
                product[field] = body[field];
            }
        }

        const updatedProduct = await product.save();
        return res.json(updatedProduct);
    } catch (error) {
        return sendError(res, error, 'Error updating product');
    }
});

// @route DELETE /api/products/:id
// @desc Delete a product
// @access Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });

        await product.deleteOne();
        return res.json({ message: 'Product removed' });
    } catch (error) {
        return sendError(res, error, 'Error deleting product');
    }
});

// @route GET /api/products/best-seller
// @desc Retrieve the product with the highest rating
// @access Public
router.get('/best-seller', async (req, res) => {
    try {
        const bestSeller = await Product.findOne().sort({ rating: -1 });
        if (!bestSeller) return res.status(404).json({ message: 'No best seller found' });
        return res.json(bestSeller);
    } catch (error) {
        return sendError(res, error, 'Error fetching best seller');
    }
});

// @route GET /api/products/new-arrivals
// @desc Retrieve the latest 8 products by creation date
// @access Public
router.get('/new-arrivals', async (req, res) => {
    try {
        const newArrivals = await Product.find().sort({ createdAt: -1 }).limit(8);
        return res.json(newArrivals);
    } catch (error) {
        return sendError(res, error, 'Error fetching new arrivals');
    }
});

// @route GET /api/products/:id
// @desc Get a single product by ID
// @access Public
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        return res.json(product);
    } catch (error) {
        return sendError(res, error, 'Error fetching product');
    }
});

// @route GET /api/products/similar/:id
// @desc Up to 4 products with the same gender and category
// @access Public
router.get('/similar/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const product = await Product.findById(id);
        if (!product) return res.status(404).json({ message: 'Product not found' });

        const similarProducts = await Product.find({
            _id: { $ne: id },
            gender: product.gender,
            category: product.category,
        }).limit(4);

        return res.json(similarProducts);
    } catch (error) {
        return sendError(res, error, 'Error fetching similar products');
    }
});

// @route GET /api/products
// @desc List products with optional filters, search, sorting and limit
// @access Public
router.get('/', async (req, res) => {
    try {
        const collection = queryString(req.query.collection);
        const category = queryString(req.query.category);
        const material = queryString(req.query.material);
        const brand = queryString(req.query.brand);
        const size = queryString(req.query.size);
        const color = queryString(req.query.color);
        const gender = queryString(req.query.gender);
        const search = queryString(req.query.search);
        const sortBy = queryString(req.query.sortBy);
        // Empty values (?maxPrice=) are ignored rather than read as 0.
        const toNumber = (value) => (queryString(value) === undefined ? NaN : Number(value));
        const minPrice = toNumber(req.query.minPrice);
        const maxPrice = toNumber(req.query.maxPrice);
        const limit = toNumber(req.query.limit);

        const query = {};
        if (collection && collection.toLowerCase() !== 'all') query.collections = collection;
        if (category && category.toLowerCase() !== 'all') query.category = category;
        if (material) query.material = { $in: csv(material) };
        if (brand) query.brand = { $in: csv(brand) };
        if (size) query.sizes = { $in: csv(size) };
        if (color) query.colors = { $in: [color] };
        if (gender) query.gender = gender;

        if (Number.isFinite(minPrice) || Number.isFinite(maxPrice)) {
            query.price = {};
            if (Number.isFinite(minPrice)) query.price.$gte = minPrice;
            if (Number.isFinite(maxPrice)) query.price.$lte = maxPrice;
        }

        if (search) {
            // Escaped so a search term cannot inject a pathological regular expression.
            const pattern = escapeRegex(search.slice(0, 100));
            query.$or = [
                { name: { $regex: pattern, $options: 'i' } },
                { description: { $regex: pattern, $options: 'i' } },
            ];
        }

        const sortOptions = {
            priceAsc: { price: 1 },
            priceDesc: { price: -1 },
            popularity: { rating: -1 },
        };
        const sort = sortOptions[sortBy] || {};

        let cursor = Product.find(query).sort(sort);
        if (Number.isInteger(limit) && limit > 0) cursor = cursor.limit(Math.min(limit, MAX_PAGE_SIZE));

        const products = await cursor;
        return res.json(products);
    } catch (error) {
        return sendError(res, error, 'Error fetching products');
    }
});

module.exports = router;
