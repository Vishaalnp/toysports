const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    subCategory: { type: String },
    description: { type: String, default: '' },
    image: { type: String },
    images: [{ type: String }],
    sku: { type: String, unique: true, sparse: true },
    isNew: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    rating: { type: Number, default: 0 },
    reviews: { type: Number, default: 0 },
    stock: { type: Number, default: 0 },
    minStock: { type: Number, default: 10 },
    features: [String],
    colors: [String],
    age: { type: String }
}, {
    timestamps: true,
    suppressReservedKeysWarning: true
});

module.exports = mongoose.model('Product', productSchema);