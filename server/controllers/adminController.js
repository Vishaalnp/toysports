const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Get admin dashboard statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getAdminStats = async (req, res) => {
    try {
        // Get total users (customers only)
        const totalCustomers = await User.countDocuments({ role: 'user' });
        
        // Get total logins
        const users = await User.find({ role: 'user' });
        const totalLogins = users.reduce((sum, user) => sum + (user.loginCount || 0), 0);
        
        // Get total orders
        const totalOrders = await Order.countDocuments();
        
        // Calculate total revenue
        const orders = await Order.find({ isPaid: true });
        const totalRevenue = orders.reduce((sum, order) => sum + order.totalPrice, 0);
        
        // Get low stock and out of stock products using dynamic minStock threshold
        const allProducts = await Product.find({});
        const lowStockProducts = allProducts.filter(p => p.stock > 0 && p.stock <= (p.minStock || 10));
        const outOfStockProducts = allProducts.filter(p => p.stock === 0);
        
        // Get recent orders
        const recentOrders = await Order.find({})
            .populate('user', 'name email')
            .sort({ createdAt: -1 })
            .limit(5);
        
        // Get trending products
        const trendingProducts = await Product.find({ isTrending: true }).limit(5);
        
        res.json({
            totalCustomers,
            totalLogins,
            totalOrders,
            totalRevenue,
            lowStockCount: lowStockProducts.length,
            outOfStockCount: outOfStockProducts.length,
            lowStockProducts,
            outOfStockProducts,
            recentOrders,
            trendingProducts,
        });
    } catch (error) {
        console.error('Get admin stats error:', error);
        res.status(500).json({ message: error.message || 'Server error fetching stats' });
    }
};

// @desc    Get all users (Admin)
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({ role: 'user' })
            .select('-password')
            .sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({ message: error.message || 'Server error fetching users' });
    }
};

// @desc    Fix duplicate Gift category (convert Gift to Gifts)
// @route   POST /api/admin/fix-categories
// @access  Private/Admin
const fixDuplicateCategories = async (req, res) => {
    try {
        // Find all products with "Gift" category (singular)
        const result = await Product.updateMany(
            { category: 'Gift' },
            { $set: { category: 'Gifts' } }
        );
        
        res.json({
            message: 'Categories normalized successfully',
            modifiedCount: result.modifiedCount,
            matchedCount: result.matchedCount
        });
    } catch (error) {
        console.error('Fix categories error:', error);
        res.status(500).json({ message: error.message || 'Server error fixing categories' });
    }
};

module.exports = {
    getAdminStats,
    getAllUsers,
    fixDuplicateCategories,
};
