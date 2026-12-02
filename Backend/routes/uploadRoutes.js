const express = require('express');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const streamifier = require('streamifier');
const { protect, admin } = require('../middleware/authMiddleware');
const logger = require('../utils/logger');

const router = express.Router();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

// In-memory storage: the buffer is streamed straight to Cloudinary.
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
    fileFilter(req, file, callback) {
        if (file.mimetype && file.mimetype.startsWith('image/')) return callback(null, true);
        const error = new Error('Only image files can be uploaded');
        error.status = 400;
        return callback(error);
    },
});

const streamUpload = (fileBuffer) =>
    new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream({ resource_type: 'image' }, (error, result) => {
            if (result) resolve(result);
            else reject(error);
        });
        streamifier.createReadStream(fileBuffer).pipe(stream);
    });

// @route POST /api/upload
// @desc Upload a product image to Cloudinary
// @access Private/Admin (previously public, which let anyone write to the Cloudinary account)
router.post('/', protect, admin, upload.single('image'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }
    try {
        const result = await streamUpload(req.file.buffer);
        return res.json({ imageurl: result.secure_url });
    } catch (error) {
        logger.error('Error uploading file to Cloudinary', { error: error && error.message });
        return res.status(502).json({ message: 'Failed to upload image' });
    }
});

module.exports = router;
