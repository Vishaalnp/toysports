const Order = require('../models/Order');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const addOrderItems = async (req, res) => {
    try {
        const {
            orderItems,
            shippingAddress,
            paymentMethod,
            itemsPrice,
            taxPrice,
            shippingPrice,
            totalPrice,
        } = req.body;

        if (orderItems && orderItems.length === 0) {
            res.status(400).json({ message: 'No order items' });
            return;
        }

        // Check stock availability and decrease stock
        const Product = require('../models/Product');
        for (const item of orderItems) {
            const product = await Product.findById(item.product);
            if (!product) {
                return res.status(404).json({ message: `Product ${item.name} not found` });
            }
            if (product.stock < item.qty) {
                return res.status(400).json({ 
                    message: `Insufficient stock for ${product.name}. Available: ${product.stock}` 
                });
            }
            // Decrease stock
            product.stock -= item.qty;
            await product.save();
        }

        const order = new Order({
            orderItems,
            user: req.user._id,
            shippingAddress,
            paymentMethod,
            itemsPrice,
            taxPrice,
            shippingPrice,
            totalPrice,
        });

        const createdOrder = await order.save();
        res.status(201).json(createdOrder);
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ message: error.message || 'Server error creating order' });
    }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate(
            'user',
            'name email'
        );

        if (order) {
            res.json(order);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        console.error('Get order by ID error:', error);
        res.status(500).json({ message: error.message || 'Server error fetching order' });
    }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id });
        res.json(orders);
    } catch (error) {
        console.error('Get my orders error:', error);
        res.status(500).json({ message: error.message || 'Server error fetching orders' });
    }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Private/Admin
const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find({})
            .populate('user', 'name email phone')
            .sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        console.error('Get all orders error:', error);
        res.status(500).json({ message: error.message || 'Server error fetching orders' });
    }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
    try {
        const { orderStatus, status, trackingNumber, courierName, estimatedDelivery, location, note, notes } = req.body;
        
        const order = await Order.findById(req.params.id);
        
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        
        // Use orderStatus if provided, otherwise use status (backward compatibility)
        const newStatus = orderStatus || status;
        if (!newStatus) {
            return res.status(400).json({ message: 'Order status is required' });
        }
        
        // Update status
        order.orderStatus = newStatus;
        
        // Update tracking info if provided
        if (trackingNumber) order.trackingNumber = trackingNumber;
        if (courierName) order.courierName = courierName;
        if (estimatedDelivery) order.estimatedDelivery = estimatedDelivery;
        
        // Use note if provided, otherwise use notes (backward compatibility)
        const statusNote = note || notes || `Order status updated to ${newStatus}`;
        
        // Add to status history
        order.statusHistory.push({
            status: newStatus,
            timestamp: new Date(),
            location: location || '',
            notes: statusNote,
            updatedBy: req.user.role
        });
        
        // Update legacy fields for backward compatibility
        if (newStatus === 'Delivered') {
            order.isDelivered = true;
            order.deliveredAt = new Date();
        }
        
        if (newStatus === 'Payment Confirmed') {
            order.isPaid = true;
            order.paidAt = new Date();
        }
        
        await order.save();
        res.json(order);
    } catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({ message: error.message || 'Server error updating order status' });
    }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelOrder = async (req, res) => {
    try {
        const { reason } = req.body;
        
        const order = await Order.findById(req.params.id);
        
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        
        // Check if user owns the order or is admin
        if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to cancel this order' });
        }
        
        // Check if order can be cancelled
        if (!order.canBeCancelled()) {
            return res.status(400).json({ 
                message: 'Order cannot be cancelled at this stage. Please contact support.' 
            });
        }
        
        // Restore product stock
        const Product = require('../models/Product');
        for (const item of order.orderItems) {
            const product = await Product.findById(item.product);
            if (product) {
                product.stock += item.qty;
                await product.save();
            }
        }
        
        // Update order
        order.isCancelled = true;
        order.orderStatus = 'Cancelled';
        order.cancellationReason = reason;
        order.cancelledAt = new Date();
        order.cancelledBy = req.user._id;
        
        // Add to status history
        order.statusHistory.push({
            status: 'Cancelled',
            timestamp: new Date(),
            notes: `Cancelled by ${req.user.role}. Reason: ${reason}`,
            updatedBy: req.user.role
        });
        
        // Handle refund for prepaid orders
        if (order.isPaid && order.paymentMethod !== 'COD') {
            order.refundStatus = 'Pending';
            order.refundAmount = order.totalPrice;
        }
        
        await order.save();
        res.json({ message: 'Order cancelled successfully', order });
    } catch (error) {
        console.error('Cancel order error:', error);
        res.status(500).json({ message: error.message || 'Server error cancelling order' });
    }
};

// @desc    Get order tracking  
// @route   GET /api/orders/:id/tracking
// @access  Private
const getOrderTracking = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        
        // Check if user owns the order or is admin
        if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to view this order' });
        }
        
        res.json({
            orderStatus: order.orderStatus,
            statusHistory: order.statusHistory,
            trackingNumber: order.trackingNumber,
            courierName: order.courierName,
            estimatedDelivery: order.estimatedDelivery,
            canBeCancelled: order.canBeCancelled()
        });
    } catch (error) {
        console.error('Get order tracking error:', error);
        res.status(500).json({ message: error.message || 'Server error fetching order tracking' });
    }
};

module.exports = {
    addOrderItems,
    getOrderById,
    getMyOrders,
    getAllOrders,
    updateOrderStatus,
    cancelOrder,
    getOrderTracking,
};