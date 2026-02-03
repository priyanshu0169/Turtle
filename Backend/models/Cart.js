const mongoose = require('mongoose');

const cartItemsSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
    },
    name: String,
    image: String,
    price: Number,
    color: String,
    size: String,
    quantity: { 
        type: Number, 
        default: 1 
    },
},
{id: false }
);

const cartSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    guestId: {
        type: String,
    },
    products: [cartItemsSchema],
    totalPrice: {
        type: Number,
        default: 0,
        required: true,
    },
},
{
    timestamps: true,
}
);

module.exports = mongoose.model('Cart', cartSchema);
