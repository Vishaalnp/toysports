import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Clock, Truck, Package, CheckCircle2, XCircle, Eye, Printer, Mail, MapPin } from 'lucide-react';

const OrderDetailsModal = ({ order, onClose, onStatusUpdate }) => {
    const [selectedStatus, setSelectedStatus] = useState(order?.status || 'pending');

    if (!order) return null;

    const statuses = [
        { value: 'pending', label: 'Pending', icon: Clock, color: 'yellow' },
        { value: 'processing', label: 'Processing', icon: Package, color: 'blue' },
        { value: 'shipped', label: 'Shipped', icon: Truck, color: 'purple' },
        { value: 'delivered', label: 'Delivered', icon: CheckCircle2, color: 'green' },
        { value: 'cancelled', label: 'Cancelled', icon: XCircle, color: 'red' }
    ];

    const currentStatusIndex = statuses.findIndex(s => s.value === (order.isDelivered ? 'delivered' : order.isPaid ? 'processing' : 'pending'));

    const handleStatusUpdate = () => {
        if (onStatusUpdate) {
            onStatusUpdate(order._id || order.id, selectedStatus);
        }
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center px-4 backdrop-blur-sm bg-slate-900/50">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-8">
                    {/* Header */}
                    <div className="flex justify-between items-start mb-8">
                        <div>
                            <h2 className="text-2xl font-black text-slate-900">Order Details</h2>
                            <p className="text-sm text-slate-500 mt-1">ID: #{(order._id || order.id).slice(-8)}</p>
                        </div>
                        <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-900 rounded-lg hover:bg-slate-100">
                            <X size={20} />
                        </button>
                    </div>

                    <div className="grid grid-cols-3 gap-6">
                        {/* Customer Info */}
                        <div className="col-span-2 space-y-6">
                            {/* Customer Card */}
                            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                                <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider mb-4">Customer Information</h3>
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-sm font-semibold text-slate-500">Name</p>
                                        <p className="text-base font-bold text-slate-900">{order.user?.name || 'Guest Customer'}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-slate-500">Email</p>
                                        <p className="text-base font-bold text-slate-900">{order.user?.email || 'N/A'}</p>
                                    </div>
                                    {order.shippingAddress && (
                                        <div>
                                            <p className="text-sm font-semibold text-slate-500 mb-2">Shipping Address</p>
                                            <div className="flex items-start gap-2">
                                                <MapPin size={16} className="text-slate-400 mt-1 shrink-0" />
                                                <div className="text-sm text-slate-700">
                                                    {order.shippingAddress.street && <p>{order.shippingAddress.street}</p>}
                                                    {order.shippingAddress.city && <p>{order.shippingAddress.city}, {order.shippingAddress.postalCode}</p>}
                                                    {order.shippingAddress.country && <p>{order.shippingAddress.country}</p>}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Order Items */}
                            <div className="bg-white rounded-2xl border border-slate-200">
                                <div className="p-6 border-b border-slate-100">
                                    <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider">Order Items</h3>
                                </div>
                                <div className="divide-y divide-slate-100">
                                    {order.orderItems?.map((item, index) => (
                                        <div key={index} className="p-6 flex items-center gap-4">
                                            <div className="w-16 h-16 rounded-xl bg-slate-50 flex items-center justify-center overflow-hidden border border-slate-200">
                                                <img 
                                                    src={item.image || item.product?.image || 'https://placehold.co/100x100/png?text=Product'} 
                                                    alt={item.name || item.product?.name} 
                                                    className="w-full h-full object-contain"
                                                />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-bold text-slate-900">{item.name || item.product?.name}</h4>
                                                <p className="text-sm text-slate-500">Qty: {item.qty || item.quantity || 1}</p>
                                            </div>
                                            <p className="text-lg font-bold text-slate-900">₹{(item.price || 0).toFixed(2)}</p>
                                        </div>
                                    )) || (
                                        <div className="p-6 text-center text-slate-500">No items</div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Status Update */}
                            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-200">
                                <h3 className="text-xs font-black text-blue-900 uppercase tracking-wider mb-4">Order Status</h3>
                                <div className="space-y-3 mb-6">
                                    {statuses.map((status, index) => {
                                        const StatusIcon = status.icon;
                                        const isActive = index <= currentStatusIndex;
                                        const isCurrent = status.value === (order.isDelivered ? 'delivered' : order.isPaid ? 'processing' : 'pending');

                                        return (
                                            <div 
                                                key={status.value}
                                                className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                                                    isCurrent ? 'bg-white shadow-sm' : 'opacity-50'
                                                }`}
                                            >
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                                    isActive ? `bg-${status.color}-500 text-white` : 'bg-slate-200 text-slate-400'
                                                }`}>
                                                    <StatusIcon size={16} />
                                                </div>
                                                <span className={`text-sm font-bold ${
                                                    isActive ? 'text-slate-900' : 'text-slate-400'
                                                }`}>
                                                    {status.label}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>

                                <select
                                    className="w-full bg-white border border-blue-200 rounded-xl px-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-blue-400 outline-none"
                                    value={selectedStatus}
                                    onChange={(e) => setSelectedStatus(e.target.value)}
                                >
                                    {statuses.map(status => (
                                        <option key={status.value} value={status.value}>{status.label}</option>
                                    ))}
                                </select>
                                <button
                                    onClick={handleStatusUpdate}
                                    className="w-full mt-3 bg-blue-600 text-white py-3 rounded-xl font-bold text-sm hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                                >
                                    <Check size={16} />
                                    Update Status
                                </button>
                            </div>

                            {/* Order Summary */}
                            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                                <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider mb-4">Order Summary</h3>
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <span className="text-sm text-slate-500">Subtotal</span>
                                        <span className="text-sm font-bold text-slate-900">
                                            ₹{((order.totalPrice || 0) - (order.taxPrice || 0) - (order.shippingPrice || 0)).toFixed(2)}
                                        </span>
                                    </div>
                                    {order.shippingPrice > 0 && (
                                        <div className="flex justify-between">
                                            <span className="text-sm text-slate-500">Shipping</span>
                                            <span className="text-sm font-bold text-slate-900">₹{(order.shippingPrice || 0).toFixed(2)}</span>
                                        </div>
                                    )}
                                    {order.taxPrice > 0 && (
                                        <div className="flex justify-between">
                                            <span className="text-sm text-slate-500">Tax</span>
                                            <span className="text-sm font-bold text-slate-900">₹{(order.taxPrice || 0).toFixed(2)}</span>
                                        </div>
                                    )}
                                    <div className="pt-3 border-t border-slate-200 flex justify-between">
                                        <span className="text-base font-bold text-slate-900">Total</span>
                                        <span className="text-xl font-black text-blue-600">₹{(order.totalPrice || 0).toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Quick Actions */}
                            <div className="space-y-2">
                                <button className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold text-sm hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                                    <Printer size={16} />
                                    Print Invoice
                                </button>
                                <button className="w-full bg-white border-2 border-slate-200 text-slate-700 py-3 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                                    <Mail size={16} />
                                    Email Customer
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default OrderDetailsModal;
