const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    orderItems: [
        {
            name: { type: String, required: true },
            qty: { type: Number, required: true },
            image: { type: String, required: true },
            price: { type: Number, required: true },
            product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true }
        }
    ],
    shippingAddress: {
        address: { type: String, required: true },
        city: { type: String, required: true },
        postalCode: { type: String, required: true },
        country: { type: String, required: true }
    },
    paymentMethod: { type: String, required: true },
    paymentResult: {
        id: { type: String },
        status: { type: String },
        update_time: { type: String },
        email_address: { type: String }
    },
    taxPrice: { type: Number, default: 0.0 },
    shippingPrice: { type: Number, default: 0.0 },
    totalPrice: { type: Number, default: 0.0 },
    isPaid: { type: Boolean, default: false },
    paidAt: { type: Date },
    isDelivered: { type: Boolean, default: false },
    deliveredAt: { type: Date },
    
    // Order Tracking & Status
    orderStatus: {
        type: String,
        enum: ['Pending', 'Payment Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled', 'Returned', 'Refunded'],
        default: 'Pending'
    },
    statusHistory: [{
        status: String,
        timestamp: { type: Date, default: Date.now },
        location: String,
        notes: String,
        updatedBy: String
    }],
    trackingNumber: String,
    courierName: String,
    estimatedDelivery: Date,
    
    // Cancellation & Refund
    isCancelled: { type: Boolean, default: false },
    cancellationReason: String,
    cancelledAt: Date,
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    refundStatus: {
        type: String,
        enum: ['Not Applicable', 'Pending', 'Processing', 'Completed'],
        default: 'Not Applicable'
    },
    refundAmount: Number,
    refundDate: Date,
    
    // Invoice
    invoiceNumber: String,
    discount: { type: Number, default: 0 },
    promoCode: String
}, { timestamps: true });

// Generate invoice number before saving
orderSchema.pre('save', function() {
    if (!this.invoiceNumber) {
        const year = new Date().getFullYear();
        const month = String(new Date().getMonth() + 1).padStart(2, '0');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        this.invoiceNumber = `INV-${year}-${month}-${random}`;
    }
});

// Method to check if order can be cancelled
orderSchema.methods.canBeCancelled = function() {
    const cancelableStatuses = ['Pending', 'Payment Confirmed', 'Processing', 'Packed'];
    return cancelableStatuses.includes(this.orderStatus) && !this.isCancelled;
};

module.exports = mongoose.model('Order', orderSchema);