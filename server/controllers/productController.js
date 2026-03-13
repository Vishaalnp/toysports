const Product = require('../models/Product');
const mongoose = require('mongoose');

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
    try {
        // Check if database is connected
        if (mongoose.connection.readyState !== 1) {
            console.warn('⚠️  Database not connected, returning empty product list');
            return res.status(200).json([]);
        }
        
        const products = await Product.find({});
        res.status(200).json(products);
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(200).json([]); // Return empty array instead of error
    }
};

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
    const product = await Product.findById(req.params.id);

    if (product) {
        res.json(product);
    } else {
        res.status(404).json({ message: 'Product not found' });
    }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res) => {
    try {
        const { 
            name, price, image, images, category, stock, minStock, 
            description, isNew, isTrending, features, sku 
        } = req.body;
        
        // Check for duplicate product (same name and category)
        const existingProduct = await Product.findOne({ 
            name: { $regex: new RegExp(`^${name}$`, 'i') },
            category: category 
        });
        
        if (existingProduct) {
            return res.status(400).json({ 
                message: `Product "${name}" already exists in ${category} category` 
            });
        }
        
        // Check for duplicate SKU if provided
        if (sku) {
            const existingSKU = await Product.findOne({ sku: sku });
            if (existingSKU) {
                return res.status(400).json({ 
                    message: `Product with SKU "${sku}" already exists` 
                });
            }
        }
        
        // Normalize category: convert "Gift" to "Gifts"
        const normalizedCategory = (category === 'Gift') ? 'Gifts' : (category || 'Sample category');
        
        const product = new Product({
            name: name || 'Sample name',
            price: price || 0,
            user: req.user._id,
            image: image || '/images/sample.jpg',
            images: images || [],
            category: normalizedCategory,
            stock: stock || 0,
            minStock: minStock || 10,
            reviews: 0,
            description: description || '',
            isNew: isNew || false,
            isTrending: isTrending || false,
            features: features || [],
            sku: sku || undefined
        });

        const createdProduct = await product.save();
        res.status(201).json(createdProduct);
    } catch (error) {
        console.error('Create product error:', error);
        if (error.code === 11000) {
            // Duplicate key error
            const field = Object.keys(error.keyPattern)[0];
            return res.status(400).json({ 
                message: `A product with this ${field} already exists` 
            });
        }
        res.status(500).json({ message: error.message || 'Server error creating product' });
    }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res) => {
    try {
        const {
            name,
            price,
            description,
            image,
            images,
            category,
            stock,
            minStock,
            sku,
            features,
            isNew,
            isTrending
        } = req.body;

        const product = await Product.findById(req.params.id);

        if (product) {
            // Check for duplicate SKU if changing SKU
            if (sku && sku !== product.sku) {
                const existingSKU = await Product.findOne({ 
                    sku: sku,
                    _id: { $ne: req.params.id }
                });
                if (existingSKU) {
                    return res.status(400).json({ 
                        message: `Product with SKU "${sku}" already exists` 
                    });
                }
            }
            
            product.name = name || product.name;
            product.price = price !== undefined ? price : product.price;
            product.description = description !== undefined ? description : product.description;
            product.image = image || product.image;
            product.images = images || product.images;
            // Normalize category: convert "Gift" to "Gifts"
            product.category = category ? (category === 'Gift' ? 'Gifts' : category) : product.category;
            product.stock = stock !== undefined ? stock : product.stock;
            product.minStock = minStock !== undefined ? minStock : product.minStock;
            product.sku = sku || product.sku;
            product.features = features || product.features;
            product.isNew = isNew !== undefined ? isNew : product.isNew;
            product.isTrending = isTrending !== undefined ? isTrending : product.isTrending;

            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        console.error('Update product error:', error);
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern)[0];
            return res.status(400).json({ 
                message: `A product with this ${field} already exists` 
            });
        }
        res.status(500).json({ message: error.message || 'Server error updating product' });
    }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (product) {
            await product.deleteOne();
            res.json({ message: 'Product removed' });
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        console.error('Delete product error:', error);
        res.status(500).json({ message: error.message || 'Server error deleting product' });
    }
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
};