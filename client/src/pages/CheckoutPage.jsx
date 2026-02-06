import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { motion } from 'framer-motion';
import { CreditCard, MapPin, User, Phone, Mail, ShoppingBag, AlertCircle, CheckCircle2, Package } from 'lucide-react';

const CheckoutPage = () => {
    const navigate = useNavigate();
    const { cart, products, currentUser, placeOrder, showNotification } = useShop();
    const [loading, setLoading] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('Card');
    const [promoCode, setPromoCode] = useState('');
    const [discount, setDiscount] = useState(0);
    const [appliedPromo, setAppliedPromo] = useState(null);
    
    const [shippingInfo, setShippingInfo] = useState({
        address: currentUser?.address || '',
        city: '',
        postalCode: '',
        country: 'India',
        phone: currentUser?.phone || ''
    });

    // Calculate prices
    const cartItems = cart.map(item => {
        const itemId = item.id || item._id;
        const product = products.find(p => (p.id || p._id) === itemId) || item;
        return { ...item, product };
    }).filter(item => item.product);

    const itemsPrice = cartItems.reduce((acc, item) => acc + (item.product.price || item.price) * item.quantity, 0);
    const shippingPrice = itemsPrice > 500 ? 0 : 50;
    const taxPrice = Number((0.18 * (itemsPrice - discount)).toFixed(2));
    const totalPrice = itemsPrice + shippingPrice + taxPrice - discount;

    // Promo code validation
    const validPromoCodes = {
        'SAVE10': { type: 'percentage', value: 10, minPurchase: 0 },
        'SAVE20': { type: 'percentage', value: 20, minPurchase: 1000 },
        'FLAT100': { type: 'fixed', value: 100, minPurchase: 500 },
        'FLAT200': { type: 'fixed', value: 200, minPurchase: 1500 },
        'WELCOME15': { type: 'percentage', value: 15, minPurchase: 0 }
    };

    const handleApplyPromo = () => {
        const code = promoCode.toUpperCase().trim();
        const promo = validPromoCodes[code];

        if (!promo) {
            showNotification('Invalid promo code', 'error');
            return;
        }

        if (itemsPrice < promo.minPurchase) {
            showNotification(`Minimum purchase of ₹${promo.minPurchase} required`, 'error');
            return;
        }

        let discountAmount = 0;
        if (promo.type === 'percentage') {
            discountAmount = (itemsPrice * promo.value) / 100;
        } else {
            discountAmount = promo.value;
        }

        setDiscount(discountAmount);
        setAppliedPromo(code);
        showNotification(`Promo code "${code}" applied! You saved ₹${discountAmount.toFixed(2)}`, 'success');
    };

    const handleRemovePromo = () => {
        setDiscount(0);
        setAppliedPromo(null);
        setPromoCode('');
        showNotification('Promo code removed', 'success');
    };

    const handleInputChange = (e) => {
        setShippingInfo({
            ...shippingInfo,
            [e.target.name]: e.target.value
        });
    };

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        
        // Validation
        if (!shippingInfo.address || !shippingInfo.city || !shippingInfo.postalCode || !shippingInfo.phone) {
            showNotification('Please fill in all shipping details', 'error');
            return;
        }

        if (cartItems.length === 0) {
            showNotification('Your cart is empty', 'error');
            return;
        }

        setLoading(true);

        const orderItems = cartItems.map(item => ({
            name: item.product?.name || item.name,
            qty: item.quantity,
            image: item.product?.image || item.image,
            price: item.product?.price || item.price,
            product: item.product?._id || item.product?.id || item._id || item.id
        }));

        const orderData = {
            orderItems,
            shippingAddress: shippingInfo,
            paymentMethod,
            itemsPrice,
            taxPrice,
            shippingPrice,
            totalPrice
        };

        const success = await placeOrder(orderData);
        setLoading(false);

        if (success) {
            showNotification('🎉 Order placed successfully! Thank you for shopping!', 'success');
            setTimeout(() => {
                navigate('/');
            }, 1500);
        }
    };

    if (cartItems.length === 0) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center px-4">
                <div className="text-center">
                    <ShoppingBag className="w-24 h-24 mx-auto text-slate-300 mb-4" />
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Your cart is empty</h2>
                    <p className="text-slate-600 mb-6">Add some products to checkout</p>
                    <button
                        onClick={() => navigate('/')}
                        className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all"
                    >
                        Continue Shopping
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 py-12 px-4">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-black text-slate-900 mb-2">Checkout</h1>
                    <p className="text-slate-600">Complete your order</p>
                </div>

                <form onSubmit={handlePlaceOrder}>
                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Left Column - Shipping & Payment */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Shipping Information */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white rounded-3xl p-8 shadow-lg border border-slate-100"
                            >
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center">
                                        <MapPin className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-slate-900">Shipping Address</h2>
                                </div>

                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-bold text-slate-700 mb-2">
                                            Full Address *
                                        </label>
                                        <input
                                            type="text"
                                            name="address"
                                            value={shippingInfo.address}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-all"
                                            placeholder="Street address, apartment, suite, etc."
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">
                                            City *
                                        </label>
                                        <input
                                            type="text"
                                            name="city"
                                            value={shippingInfo.city}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-all"
                                            placeholder="Enter city"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">
                                            Postal Code *
                                        </label>
                                        <input
                                            type="text"
                                            name="postalCode"
                                            value={shippingInfo.postalCode}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-all"
                                            placeholder="PIN code"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">
                                            Country *
                                        </label>
                                        <input
                                            type="text"
                                            name="country"
                                            value={shippingInfo.country}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-all bg-slate-50"
                                            readOnly
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">
                                            Phone Number *
                                        </label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={shippingInfo.phone}
                                            onChange={handleInputChange}
                                            required
                                            pattern="[0-9]{10}"
                                            className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-all"
                                            placeholder="10 digit number"
                                        />
                                    </div>
                                </div>
                            </motion.div>

                            {/* Payment Method */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="bg-white rounded-3xl p-8 shadow-lg border border-slate-100"
                            >
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center">
                                        <CreditCard className="w-6 h-6 text-green-600" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-slate-900">Payment Method</h2>
                                </div>

                                <div className="space-y-3">
                                    {['Card', 'UPI', 'Cash on Delivery'].map((method) => (
                                        <label
                                            key={method}
                                            className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                                                paymentMethod === method
                                                    ? 'border-blue-500 bg-blue-50'
                                                    : 'border-slate-200 hover:border-slate-300'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="paymentMethod"
                                                value={method}
                                                checked={paymentMethod === method}
                                                onChange={(e) => setPaymentMethod(e.target.value)}
                                                className="w-5 h-5 text-blue-600"
                                            />
                                            <span className="font-semibold text-slate-800">{method}</span>
                                        </label>
                                    ))}
                                </div>
                            </motion.div>
                        </div>

                        {/* Right Column - Order Summary */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="lg:col-span-1"
                        >
                            <div className="bg-white rounded-3xl p-8 shadow-lg border border-slate-100 sticky top-24">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center">
                                        <Package className="w-6 h-6 text-purple-600" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-slate-900">Order Summary</h2>
                                </div>

                                {/* Cart Items */}
                                <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
                                    {cartItems.map((item, index) => (
                                        <div key={item.id || item._id || index} className="flex gap-3">
                                            <img
                                                src={item.product?.image || item.image}
                                                alt={item.product?.name || item.name}
                                                className="w-16 h-16 object-cover rounded-xl"
                                            />
                                            <div className="flex-1">
                                                <h3 className="font-bold text-sm text-slate-800 line-clamp-1">
                                                    {item.product?.name || item.name}
                                                </h3>
                                                <p className="text-xs text-slate-600">Qty: {item.quantity}</p>
                                                <p className="font-bold text-sm text-slate-900">
                                                    ₹{((item.product?.price || item.price) * item.quantity).toFixed(2)}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Promo Code Section */}
                                <div className="mb-6">
                                    <label className="block text-sm font-bold text-slate-700 mb-2">
                                        Promo Code
                                    </label>
                                    {!appliedPromo ? (
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={promoCode}
                                                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                                                placeholder="Enter promo code"
                                                className="flex-1 px-4 py-2.5 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-all text-sm font-semibold"
                                            />
                                            <button
                                                type="button"
                                                onClick={handleApplyPromo}
                                                className="px-6 py-2.5 bg-blue-500 text-white rounded-xl font-bold hover:bg-blue-600 transition-all text-sm"
                                            >
                                                Apply
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-between p-3 bg-green-50 border-2 border-green-200 rounded-xl">
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 className="w-5 h-5 text-green-600" />
                                                <span className="font-bold text-green-700 text-sm">{appliedPromo}</span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={handleRemovePromo}
                                                className="text-red-600 hover:text-red-700 font-semibold text-sm"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    )}
                                    <p className="text-xs text-slate-500 mt-2">
                                        Try: SAVE10, SAVE20, FLAT100, FLAT200, WELCOME15
                                    </p>
                                </div>

                                <div className="border-t border-slate-200 pt-4 space-y-2 mb-6">
                                    <div className="flex justify-between text-slate-700">
                                        <span>Subtotal</span>
                                        <span className="font-semibold">₹{itemsPrice.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-slate-700">
                                        <span>Shipping</span>
                                        <span className="font-semibold">
                                            {shippingPrice === 0 ? 'FREE' : `₹${shippingPrice.toFixed(2)}`}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-slate-700">
                                        <span>Tax (18%)</span>
                                        <span className="font-semibold">₹{taxPrice.toFixed(2)}</span>
                                    </div>
                                    {discount > 0 && (
                                        <div className="flex justify-between text-green-600">
                                            <span className="font-semibold">Discount</span>
                                            <span className="font-bold">-₹{discount.toFixed(2)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-xl font-black text-slate-900 pt-2 border-t border-slate-200">
                                        <span>Total</span>
                                        <span>₹{totalPrice.toFixed(2)}</span>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl font-black text-sm hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {loading ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 className="w-5 h-5" />
                                            Place Order
                                        </>
                                    )}
                                </button>

                                {shippingPrice === 0 && (
                                    <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-2">
                                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                                        <span className="text-sm text-green-700 font-semibold">
                                            You qualify for FREE shipping!
                                        </span>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CheckoutPage;
