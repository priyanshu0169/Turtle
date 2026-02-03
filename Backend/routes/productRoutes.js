const express = require('express');
const Product = require('../models/Products');
const { protect, admin } = require('../middleware/authMiddleware');
const mongoose = require('mongoose');
const router = express.Router();

// @route POST /api/products
// @desc Create a new product (Protected route)
// @access Private/Admin
router.post('/', protect, admin, async (req, res) => {
   try {
    const { 
        name, 
        description, 
        price, 
        discountPrice, 
        countInStock,
        category, 
        brand,
        sizes,
        colors,
        collections,
        material,
        gender,
        images,
        isFeatured,
        isPublished,
        tags,
        dimensions,
        weight,
        sku
        } = req.body;

    const newProduct = new Product({
        name,
        description,
        price,
        discountPrice,
        countInStock,
        category,
        brand,
        sizes,
        colors,
        collections,
        material,
        gender,
        images,
        isFeatured,
        isPublished,
        tags,
        dimensions,
        weight,
        sku,
        user: req.user.id,  // Associate product with the admin user creating it
    });



    const createdProduct = await newProduct.save();
    res.status(201).json(createdProduct);
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({ message: 'Server error' });
    }
});


// @route PUT /api/products/:id
// @desc Update an existing product ID(Protected route)
// @access Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            discountPrice,
            countInStock,
            category,
            brand,
            sizes,
            colors,
            collections,
            material,
            gender,
            images,
            isFeatured,
            isPublished,
            tags,
            dimensions,
            weight,
            sku
        } = req.body;

        // Find the product by ID
        const product = await Product.findById(req.params.id);

        if (product) {
            // Update product fields
            product.name = name || product.name;
            product.description = description || product.description;
            product.price = price || product.price;
            product.discountPrice = discountPrice || product.discountPrice;
            product.countInStock = countInStock || product.countInStock;
            product.category = category || product.category;
            product.brand = brand || product.brand;
            product.sizes = sizes || product.sizes;
            product.colors = colors || product.colors;
            product.collections = collections || product.collections;
            product.material = material || product.material;
            product.gender = gender || product.gender;
            product.images = images || product.images;
            product.isFeatured = isFeatured !== undefined ? isFeatured : product.isFeatured;
            product.isPublished = isPublished !== undefined ? isPublished : product.isPublished;
            product.tags = tags || product.tags;
            product.dimensions = dimensions || product.dimensions;
            product.weight = weight || product.weight;
            product.sku = sku || product.sku;

            // Save the updated product
            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ message: 'Server error' });
    }
});


// @route DELETE /api/products/:id
// @desc Delete a product (Protected route)
// @access Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        // Find the product by ID
        const product = await Product.findById(req.params.id);

        if (product) {
            // Remove product from database
        await product.deleteOne();
        res.json({ message: 'Product removed' });
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ message: 'Server error' });
    }
});


// @route GET /api/products/best-seller
// @desc Retrieve the product with highest rating
// @access Public
router.get('/best-seller', async (req, res) => {   
    try {
        const bestSeller = await Product.findOne().sort({ rating: -1 });
        if (bestSeller) {
            res.json(bestSeller);
        } else {
            res.status(404).json({ message: 'No best seller found' });
        }
    }
    catch (error) {
        console.error('Error fetching best seller:', error);
        res.status(500).send({ message: 'Server error' });
    }
});


// @route GET /api/products/new-arrivals
// @desc Retrieve latest 8 products - Creation date
// @access Public
router.get('/new-arrivals', async (req, res) => {   
    try {
        // Fetch latest 8 products based on creation date
        const newArrivals = await Product.find().sort({ createdAt: -1 }).limit(8);
        res.json(newArrivals);
    } catch (error) {
        console.error('Error fetching new arrivals:', error);
        res.status(500).json({ message: 'Server error' });
    }
});


// @route GET /api/products/:id
// @desc Get a single product by ID
// @access Public
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (product) {
            res.json(product);
        }
        else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({ message: 'Server error' });
    }
});


// To display similar products based on category or brand
// @route GET /api/products/similar/:id
// @desc Get similar products by category or brand
// @access Public
router.get('/similar/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        // Logic for finding similar products
        const similarProducts = await Product.find({
            _id: { $ne: id }, // Use _id instead of id
            gender: product.gender,
            category: product.category
        }).limit(4); // Limit to 4 similar products

        res.json(similarProducts);
    } catch (error) {
        console.error('Error fetching similar products:', error);
        res.status(500).json({ message: 'Server error' });
    }
});


// @route GET /api/products
// @desc Get all products with optional filters
// @access Public
router.get('/', async (req, res) => {
    try {
        const { collection,size,color, brand, minPrice, maxPrice, gender,sortBy,search,category,material,limit } = req.query;
      let query = {};

      // Filter logic
     if (collection && collection.toLocaleLowerCase() !== 'all') {
        query.collections = collection;
     }
      if (category && category.toLocaleLowerCase() !== 'all') {
        query.category = category;
      }
      if (material){
        query.material = { $in: material.split(',') };
      }
        if (brand){
        query.brand = { $in: brand.split(',') };
      }
        if (size){
        query.sizes = { $in: size.split(',') };
      }
      if (color){
        query.colors = { $in: [color] };
      }
        if (gender){
        query.gender = gender;
        }
        if (minPrice || maxPrice) {
        query.price = {};
        if (minPrice) query.price.$gte = Number(minPrice);
        if (maxPrice) query.price.$lte = Number(maxPrice);
      }
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
            ];
        }
            // Sorting logic
            let sort = {};
            if (sortBy) {
                switch (sortBy) {
                    case 'priceAsc':
                        sort = { price: 1 };
                        break;
                    case 'priceDesc':
                        sort = { price: -1 };
                        break;
                    case 'popularity':
                        sort = { rating: -1 };
                        break;
                    default:
                        sort = {};
                }
            }


        // Fetch products from database and apply sorting and limiting
        let products = await Product.find(query)
            .sort(sort)
            .limit(limit ? Number(limit) : 0);
        res.json(products);


    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ message: 'Server error' });
    }
});


module.exports = router;