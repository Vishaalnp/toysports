import React, { useState, useEffect, useRef } from 'react';
import { User, Package, Heart, Settings, LogOut, Edit2, Camera, Mail, Phone, MapPin, Calendar, Upload, X, Check, Truck, FileText, XCircle, Download, Eye } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { motion, AnimatePresence } from 'framer-motion';
import { generateInvoice } from '../utils/invoiceGenerator';

const Dashboard = () => {
    const { currentUser, logout, wishlist, orders, updateProfile, fetchMyOrders, cancelOrder, getOrderTracking } = useShop();
    const navigate = useNavigate();
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showTrackingModal, setShowTrackingModal] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [trackingData, setTrackingData] = useState(null);
    const [cancelReason, setCancelReason] = useState('');
    const [profileData, setProfileData] = useState({
        name: currentUser?.name || '',
        email: currentUser?.email || '',
        phone: currentUser?.phone || '',
        address: currentUser?.address || '',
        profileImage: currentUser?.profileImage || ''
    });
    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);

    // Fetch user's orders on component mount
    useEffect(() => {
        if (currentUser) {
            fetchMyOrders();
        }
    }, [currentUser, fetchMyOrders]);

    // Update profileData when currentUser changes
    useEffect(() => {
        if (currentUser) {
            setProfileData({
                name: currentUser.name || '',
                email: currentUser.email || '',
                phone: currentUser.phone || '',
                address: currentUser.address || '',
                profileImage: currentUser.profileImage || ''
            });
        }
    }, [currentUser]);

    // Use currentUser if available, otherwise fallback
    const user = currentUser || {
        name: "Guest User",
        email: "guest@example.com",
        joined: "December 2025",
        role: "user",
        profileImage: "https://ui-avatars.com/api/?name=Guest+User&background=random&size=200"
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                alert('Please select an image file');
                return;
            }
            // Validate file size (5MB max)
            if (file.size > 5 * 1024 * 1024) {
                alert('Image size must be less than 5MB');
                return;
            }
            
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
                setProfileData({ ...profileData, profileImage: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveImage = () => {
        setImagePreview(null);
        setProfileData({ 
            ...profileData, 
            profileImage: `https://ui-avatars.com/api/?name=${encodeURIComponent(profileData.name || 'User')}&background=random&size=200`
        });
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSaveProfile = async () => {
        const result = await updateProfile(profileData);
        if (result.success) {
            setIsEditingProfile(false);
            setImagePreview(null);
        }
    };

    // Order Tracking Handler
    const handleTrackOrder = async (order) => {
        setSelectedOrder(order);
        const result = await getOrderTracking(order._id || order.id);
        if (result.success) {
            setTrackingData(result.data);
            setShowTrackingModal(true);
        }
    };

    // Cancel Order Handler
    const handleCancelOrder = (order) => {
        setSelectedOrder(order);
        setShowCancelModal(true);
    };

    const confirmCancelOrder = async () => {
        if (!selectedOrder) return;
        
        const result = await cancelOrder(selectedOrder._id || selectedOrder.id, cancelReason);
        if (result.success) {
            setShowCancelModal(false);
            setCancelReason('');
            setSelectedOrder(null);
            // Refresh orders
            fetchMyOrders();
        }
    };

    // Download Invoice Handler
    const handleDownloadInvoice = (order) => {
        generateInvoice(order, currentUser);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    };

    const stats = [
        { label: 'Orders', value: orders.length.toString(), icon: Package },
        { label: 'Wishlist', value: wishlist.length.toString(), icon: Heart },
    ];

    return (
        <div className="pt-40 pb-32 min-h-screen bg-mesh selection:bg-spectra-cyan selection:text-primary">
            <div className="container mx-auto px-6 max-w-6xl relative">
                {/* Background Glows */}
                <div className="absolute top-0 -left-40 w-[800px] h-[800px] bg-spectra-cyan/5 blur-[180px] rounded-full pointer-events-none"></div>
                <div className="absolute bottom-0 -right-40 w-[600px] h-[600px] bg-spectra-rose/5 blur-[150px] rounded-full pointer-events-none"></div>

                <div className="max-w-6xl mx-auto relative z-10">

                    {/* Welcome Section */}
                    <div className="glass-vibrant rounded-[4rem] p-12 lg:p-16 shadow-2xl mb-16 flex flex-col md:flex-row items-center gap-12 group hover:shadow-spectra-cyan/20 transition-all duration-700 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-spectra-cyan/5 blur-[120px] rounded-full -mr-64 -mt-64 group-hover:scale-110 transition-transform duration-1000"></div>
                        <div className="absolute inset-0 bg-gradient-spectra opacity-[0.03] animate-gradient"></div>

                        <div className="relative group/avatar">
                            <div className="w-32 h-32 rounded-[2.5rem] overflow-hidden shadow-2xl group-hover:scale-110 transition-transform duration-700 relative z-10 glow-accent border-4 border-white">
                                <img 
                                    src={user.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random&size=200`} 
                                    alt={user.name}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random&size=200`;
                                    }}
                                    loading="lazy"
                                />
                            </div>
                            <button 
                                onClick={() => setIsEditingProfile(true)}
                                className="absolute -bottom-2 -right-2 w-12 h-12 bg-spectra-cyan text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform z-20"
                            >
                                <Camera size={20} />
                            </button>
                        </div>

                        <div className="text-center md:text-left flex-1 relative z-10">
                            <div className="flex items-center justify-center md:justify-start gap-4 mb-4">
                                <span className="w-12 h-[3px] bg-gradient-spectra animate-gradient rounded-full"></span>
                                <span className="text-spectra-cyan font-black tracking-[0.4em] text-[10px] uppercase">
                                    {user.role === 'admin' ? '👑 Admin Account' : '✓ Verified Member'}
                                </span>
                            </div>
                            <h1 className="text-5xl lg:text-7xl font-black text-primary mb-3 tracking-tighter uppercase italic leading-[0.9]">
                                {user.name}<span className="text-gradient">.</span>
                            </h1>
                            <div className="space-y-2 text-slate-500 font-bold text-sm">
                                <p className="flex items-center gap-2 justify-center md:justify-start">
                                    <Mail size={16} className="text-spectra-cyan" />
                                    {user.email}
                                </p>
                                {user.phone && (
                                    <p className="flex items-center gap-2 justify-center md:justify-start">
                                        <Phone size={16} className="text-spectra-violet" />
                                        {user.phone}
                                    </p>
                                )}
                                {user.address && (
                                    <p className="flex items-center gap-2 justify-center md:justify-start">
                                        <MapPin size={16} className="text-spectra-rose" />
                                        {user.address}
                                    </p>
                                )}
                                <p className="flex items-center gap-2 justify-center md:justify-start opacity-70">
                                    <Calendar size={16} />
                                    Member Since {formatDate(user.createdAt) || 'December 2025'}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col gap-4 relative z-10">
                            <button 
                                onClick={() => setIsEditingProfile(true)}
                                className="flex items-center gap-3 px-8 py-5 rounded-2xl bg-white border border-slate-100 text-spectra-cyan hover:bg-spectra-cyan hover:text-white hover:border-transparent transition-all text-[10px] font-black tracking-[0.3em] uppercase shadow-lg"
                            >
                                <Edit2 size={18} />
                                EDIT PROFILE
                            </button>
                            <button onClick={handleLogout} className="flex items-center gap-3 px-8 py-5 rounded-2xl bg-white border border-slate-100 text-spectra-rose hover:bg-spectra-rose hover:text-white hover:border-transparent transition-all text-[10px] font-black tracking-[0.3em] uppercase shadow-lg">
                                <LogOut size={18} />
                                LOG OUT
                            </button>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
                        {stats.map((stat, index) => (
                            <div key={index} className="glass-vibrant p-10 rounded-[3rem] shadow-xl flex items-center gap-8 hover:scale-[1.05] transition-all duration-500 group relative overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-spectra opacity-[0.02] group-hover:opacity-[0.05] transition-opacity animate-gradient"></div>
                                <div className={`w-20 h-20 rounded-[1.5rem] bg-white border border-slate-100 flex items-center justify-center ${index === 0 ? 'text-spectra-violet glow-primary' : 'text-spectra-rose glow-magenta'} group-hover:scale-110 transition-transform duration-700 relative shadow-lg`}>
                                    <stat.icon size={32} className="relative z-10" />
                                </div>
                                <div className="flex-1 relative z-10">
                                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] mb-2">Total {stat.label}</p>
                                    <p className="text-5xl font-black text-primary tracking-tighter italic">{stat.value}</p>
                                </div>
                            </div>
                        ))}
                        <div className="bg-slate-900 p-10 rounded-[3rem] border border-white/5 shadow-2xl relative overflow-hidden flex flex-col justify-center group glow-accent">
                            <div className="absolute inset-0 bg-gradient-spectra opacity-20 animate-gradient"></div>
                            <div className="absolute top-0 right-0 p-8 opacity-10 italic font-black text-8xl text-white select-none group-hover:scale-125 transition-transform duration-1000">ELITE</div>
                            <p className="text-spectra-cyan text-[10px] font-black uppercase tracking-[0.4em] mb-2 relative z-10">Account Level</p>
                            <p className="text-5xl font-black text-white tracking-tighter relative z-10 italic uppercase">Premium Member</p>
                            <div className="absolute bottom-0 left-0 w-full h-1.5 bg-gradient-spectra animate-gradient"></div>
                        </div>
                    </div>

                    {/* Content Section */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        {/* Recent Orders */}
                        <div className="glass-vibrant p-8 rounded-[3rem] shadow-xl relative overflow-hidden group/activity">
                            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-spectra animate-gradient opacity-20"></div>
                            <h2 className="text-2xl font-black text-primary mb-6 flex items-center gap-3 tracking-tight">
                                <Package size={24} className="text-spectra-violet" />
                                Order History
                            </h2>
                            {orders && orders.length > 0 ? (
                                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                                    {orders.map((order, index) => (
                                        <motion.div
                                            key={order._id || order.id || index}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.1 }}
                                            className="bg-white/60 backdrop-blur-sm p-5 rounded-2xl border border-slate-200 hover:border-blue-300 hover:shadow-lg transition-all"
                                        >
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <p className="font-black text-xs text-slate-600 uppercase tracking-wider">
                                                        Order #{(order._id || order.id).slice(-8)}
                                                    </p>
                                                    <p className="text-xs text-slate-500 font-semibold mt-1">
                                                        {new Date(order.createdAt || order.date).toLocaleDateString('en-US', { 
                                                            month: 'short', 
                                                            day: 'numeric', 
                                                            year: 'numeric' 
                                                        })}
                                                    </p>
                                                </div>
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                                    order.orderStatus === 'Delivered' || order.isDelivered 
                                                        ? 'bg-green-100 text-green-700' 
                                                        : order.orderStatus === 'Cancelled' || order.isCancelled
                                                        ? 'bg-red-100 text-red-700'
                                                        : order.orderStatus === 'Shipped'
                                                        ? 'bg-blue-100 text-blue-700'
                                                        : order.orderStatus === 'Processing'
                                                        ? 'bg-yellow-100 text-yellow-700'
                                                        : order.isPaid 
                                                        ? 'bg-blue-100 text-blue-700' 
                                                        : 'bg-yellow-100 text-yellow-700'
                                                }`}>
                                                    {order.orderStatus || (order.isDelivered ? 'Delivered' : order.isPaid ? 'Paid' : 'Pending')}
                                                </span>
                                            </div>
                                            
                                            {/* Order Items */}
                                            {order.orderItems && order.orderItems.length > 0 && (
                                                <div className="space-y-2 mb-3">
                                                    {order.orderItems.slice(0, 2).map((item, idx) => (
                                                        <div key={idx} className="flex items-center gap-3">
                                                            <img 
                                                                src={item.image || 'https://placehold.co/50x50/png?text=Product'} 
                                                                alt={item.name}
                                                                className="w-12 h-12 rounded-lg object-cover border-2 border-slate-100"
                                                            />
                                                            <div className="flex-1 min-w-0">
                                                                <p className="text-sm font-bold text-slate-800 truncate">
                                                                    {item.name}
                                                                </p>
                                                                <p className="text-xs text-slate-500 font-semibold">
                                                                    Qty: {item.qty || item.quantity} × ₹{item.price}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                    {order.orderItems.length > 2 && (
                                                        <p className="text-xs text-slate-500 font-semibold ml-15">
                                                            +{order.orderItems.length - 2} more items
                                                        </p>
                                                    )}
                                                </div>
                                            )}
                                            
                                            <div className="flex items-center justify-between pt-3 border-t border-slate-100 mb-3">
                                                <span className="text-xs font-semibold text-slate-600">Total Amount</span>
                                                <span className="text-lg font-black text-green-600">
                                                    ₹{order.totalPrice?.toFixed(2) || order.amount}
                                                </span>
                                            </div>
                                            
                                            {/* Action Buttons */}
                                            <div className="flex gap-2 flex-wrap">
                                                <button
                                                    onClick={() => handleTrackOrder(order)}
                                                    className="flex-1 min-w-[120px] px-3 py-2 bg-blue-100 text-blue-700 rounded-lg text-xs font-bold hover:bg-blue-200 transition-colors flex items-center justify-center gap-1"
                                                >
                                                    <Truck size={14} />
                                                    Track Order
                                                </button>
                                                {(!order.isCancelled && !order.isDelivered && order.orderStatus !== 'Delivered' && order.orderStatus !== 'Cancelled' && order.orderStatus !== 'Shipped') && (
                                                    <button
                                                        onClick={() => handleCancelOrder(order)}
                                                        className="flex-1 min-w-[120px] px-3 py-2 bg-red-100 text-red-700 rounded-lg text-xs font-bold hover:bg-red-200 transition-colors flex items-center justify-center gap-1"
                                                    >
                                                        <XCircle size={14} />
                                                        Cancel
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleDownloadInvoice(order)}
                                                    className="flex-1 min-w-[120px] px-3 py-2 bg-green-100 text-green-700 rounded-lg text-xs font-bold hover:bg-green-200 transition-colors flex items-center justify-center gap-1"
                                                >
                                                    <Download size={14} />
                                                    Invoice
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-16 bg-white/50 backdrop-blur-sm rounded-[2rem] border border-slate-100">
                                    <Package size={48} className="mx-auto mb-4 opacity-20 text-spectra-violet" />
                                    <p className="font-bold text-sm text-slate-500">No orders yet</p>
                                    <Link to="/" className="text-spectra-violet font-bold text-xs mt-4 inline-block hover:text-primary transition-all">
                                        Start Shopping
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* Wishlist Preview */}
                        <div className="glass-vibrant p-8 rounded-[3rem] shadow-xl relative overflow-hidden group/wishlist">
                            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-spectra animate-gradient opacity-20"></div>
                            <h2 className="text-2xl font-black text-primary mb-6 flex items-center gap-3 tracking-tight">
                                <Heart size={24} className="text-spectra-rose" />
                                Your Wishlist
                            </h2>
                            {wishlist && wishlist.length > 0 ? (
                                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                                    {wishlist.map((item, index) => (
                                        <motion.div
                                            key={item._id || item.id || index}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.1 }}
                                            className="bg-white/60 backdrop-blur-sm p-5 rounded-2xl border border-slate-200 hover:border-pink-300 hover:shadow-lg transition-all group/item"
                                        >
                                            <div className="flex items-start gap-4">
                                                <Link to={`/product/${item._id || item.id}`} className="flex-shrink-0">
                                                    <img 
                                                        src={item.image || 'https://placehold.co/100x100/png?text=Product'} 
                                                        alt={item.name}
                                                        className="w-20 h-20 rounded-xl object-cover border-2 border-slate-100 group-hover/item:scale-110 transition-transform"
                                                    />
                                                </Link>
                                                <div className="flex-1 min-w-0">
                                                    <Link to={`/product/${item._id || item.id}`}>
                                                        <h3 className="text-sm font-black text-slate-800 mb-1 truncate hover:text-blue-600 transition-colors">
                                                            {item.name}
                                                        </h3>
                                                    </Link>
                                                    <p className="text-xs text-slate-500 font-semibold mb-2">
                                                        {item.category}
                                                    </p>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-lg font-black text-green-600">
                                                            ₹{item.price}
                                                        </span>
                                                        {item.originalPrice && item.originalPrice > item.price && (
                                                            <span className="text-xs text-slate-400 line-through font-semibold">
                                                                ₹{item.originalPrice}
                                                            </span>
                                                        )}
                                                    </div>
                                                    {item.stock !== undefined && (
                                                        <p className={`text-xs font-bold mt-2 ${item.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                            {item.stock > 0 ? `${item.stock} in stock` : 'Out of stock'}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-16 bg-white/50 backdrop-blur-sm rounded-[2rem] border border-slate-100">
                                    <Heart size={48} className="mx-auto mb-4 opacity-20 text-spectra-rose" />
                                    <p className="font-bold text-sm text-slate-500">Your wishlist is empty</p>
                                    <Link to="/category/toys" className="text-spectra-rose font-bold text-xs mt-4 inline-block hover:text-primary transition-all">
                                        Explore Products
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Edit Profile Modal */}
                    <AnimatePresence>
                        {isEditingProfile && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gradient-to-br from-black/60 via-purple-900/30 to-black/60 backdrop-blur-md"
                                onClick={() => setIsEditingProfile(false)}
                            >
                                <motion.div
                                    initial={{ scale: 0.9, y: 20, opacity: 0 }}
                                    animate={{ scale: 1, y: 0, opacity: 1 }}
                                    exit={{ scale: 0.9, y: 20, opacity: 0 }}
                                    transition={{ type: "spring", damping: 25, stiffness: 300 }}
                                    onClick={(e) => e.stopPropagation()}
                                    className="bg-gradient-to-br from-white via-blue-50/50 to-purple-50/50 rounded-[2.5rem] p-10 w-full max-w-2xl shadow-2xl relative overflow-hidden border-4 border-white/50"
                                >
                                    {/* Animated Background Elements */}
                                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 animate-gradient"></div>
                                    <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl"></div>
                                    <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-gradient-to-br from-pink-400/20 to-orange-400/20 rounded-full blur-3xl"></div>
                                    
                                    {/* Close Button */}
                                    <button
                                        onClick={() => setIsEditingProfile(false)}
                                        className="absolute top-6 right-6 w-10 h-10 bg-white/80 hover:bg-white text-slate-600 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-all z-10"
                                    >
                                        <X size={20} />
                                    </button>
                                    
                                    <div className="relative z-10">
                                        <div className="flex items-center gap-3 mb-8">
                                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                                                <User size={24} className="text-white" />
                                            </div>
                                            <div>
                                                <h2 className="text-3xl font-black text-slate-900 tracking-tight">
                                                    Edit Profile
                                                </h2>
                                                <p className="text-sm text-slate-500 font-semibold">Update your personal information</p>
                                            </div>
                                        </div>

                                        <div className="space-y-5">
                                            {/* Profile Picture Upload */}
                                            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/80 shadow-sm">
                                                <label className="block text-xs font-black text-slate-600 mb-4 tracking-wider uppercase flex items-center gap-2">
                                                    <Camera size={14} className="text-blue-500" />
                                                    Profile Picture
                                                </label>
                                                <div className="flex items-center gap-6">
                                                    <div className="relative group">
                                                        <div className="w-24 h-24 rounded-2xl overflow-hidden shadow-xl border-4 border-white ring-2 ring-blue-500/20">
                                                            <img 
                                                                src={imagePreview || profileData.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(profileData.name || 'User')}&background=random&size=200`}
                                                                alt="Profile Preview"
                                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                                            />
                                                        </div>
                                                        {imagePreview && (
                                                            <button
                                                                type="button"
                                                                onClick={handleRemoveImage}
                                                                className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br from-red-500 to-pink-500 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform z-10"
                                                            >
                                                                <X size={16} />
                                                            </button>
                                                        )}
                                                        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/0 to-purple-500/0 group-hover:from-blue-500/10 group-hover:to-purple-500/10 transition-all"></div>
                                                    </div>
                                                    <div className="flex-1">
                                                        <input
                                                            ref={fileInputRef}
                                                            type="file"
                                                            accept="image/*"
                                                            onChange={handleImageUpload}
                                                            className="hidden"
                                                            id="profile-image-upload"
                                                        />
                                                        <label
                                                            htmlFor="profile-image-upload"
                                                            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-bold text-xs hover:shadow-lg hover:scale-105 transition-all cursor-pointer"
                                                        >
                                                            <Upload size={16} />
                                                            Upload New Photo
                                                        </label>
                                                        <p className="text-xs text-slate-500 mt-2 font-semibold">JPG, PNG or GIF (max 5MB)</p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="col-span-2">
                                                    <label className="block text-xs font-black text-slate-600 mb-2 tracking-wider uppercase">Full Name</label>
                                                    <input
                                                        type="text"
                                                        value={profileData.name}
                                                        onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                                        className="w-full px-5 py-3.5 rounded-xl bg-white/80 border-2 border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-semibold text-sm shadow-sm"
                                                        placeholder="Enter your full name"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="block text-xs font-black text-slate-600 mb-2 tracking-wider uppercase">Email</label>
                                                    <input
                                                        type="email"
                                                        value={profileData.email}
                                                        onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                                                        className="w-full px-5 py-3.5 rounded-xl bg-white/80 border-2 border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-semibold text-sm shadow-sm"
                                                        placeholder="your@email.com"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="block text-xs font-black text-slate-600 mb-2 tracking-wider uppercase">Phone</label>
                                                    <input
                                                        type="tel"
                                                        value={profileData.phone}
                                                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                                                        className="w-full px-5 py-3.5 rounded-xl bg-white/80 border-2 border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-semibold text-sm shadow-sm"
                                                        placeholder="+91 1234567890"
                                                    />
                                                </div>

                                                <div className="col-span-2">
                                                    <label className="block text-xs font-black text-slate-600 mb-2 tracking-wider uppercase">Address</label>
                                                    <textarea
                                                        value={profileData.address}
                                                        onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                                                        rows="3"
                                                        className="w-full px-5 py-3.5 rounded-xl bg-white/80 border-2 border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-semibold text-sm resize-none shadow-sm"
                                                        placeholder="Enter your address"
                                                    />
                                                </div>
                                            </div>

                                            <div className="flex gap-3 pt-4">
                                                <button
                                                    onClick={handleSaveProfile}
                                                    className="flex-1 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-black text-sm tracking-wider uppercase hover:shadow-xl hover:scale-105 transition-all flex items-center justify-center gap-2"
                                                >
                                                    <Check size={18} />
                                                    Save Changes
                                                </button>
                                                <button
                                                    onClick={() => setIsEditingProfile(false)}
                                                    className="px-8 py-4 bg-white border-2 border-slate-200 text-slate-600 rounded-xl font-black text-sm tracking-wider uppercase hover:bg-slate-50 hover:border-slate-300 transition-all"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Order Tracking Modal */}
                    <AnimatePresence>
                        {showTrackingModal && selectedOrder && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
                                onClick={() => setShowTrackingModal(false)}
                            >
                                <motion.div
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.9, opacity: 0 }}
                                    className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <div className="p-6 border-b border-slate-200">
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <h3 className="text-2xl font-black text-slate-800">Order Tracking</h3>
                                                <p className="text-slate-600 mt-1">Order #{selectedOrder._id.slice(-8).toUpperCase()}</p>
                                            </div>
                                            <button
                                                onClick={() => setShowTrackingModal(false)}
                                                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                                            >
                                                <XCircle size={24} className="text-slate-400" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="p-6">
                                        {/* Current Status */}
                                        <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
                                            <div className="flex items-center gap-3">
                                                <Truck className="text-blue-600" size={24} />
                                                <div>
                                                    <p className="text-sm text-slate-600">Current Status</p>
                                                    <p className="text-xl font-black text-slate-800">{selectedOrder.orderStatus}</p>
                                                </div>
                                            </div>
                                            {trackingData?.trackingNumber && (
                                                <div className="mt-3 pt-3 border-t border-blue-200">
                                                    <p className="text-sm text-slate-600">Tracking Number: <span className="font-bold text-slate-800">{trackingData.trackingNumber}</span></p>
                                                    {trackingData.courierName && (
                                                        <p className="text-sm text-slate-600 mt-1">Courier: <span className="font-bold text-slate-800">{trackingData.courierName}</span></p>
                                                    )}
                                                    {trackingData.estimatedDelivery && (
                                                        <p className="text-sm text-slate-600 mt-1">Estimated Delivery: <span className="font-bold text-slate-800">{new Date(trackingData.estimatedDelivery).toLocaleDateString()}</span></p>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        {/* Status Timeline */}
                                        <div className="space-y-4">
                                            <h4 className="font-black text-slate-800">Order Timeline</h4>
                                            {trackingData?.statusHistory && trackingData.statusHistory.length > 0 ? (
                                                <div className="relative">
                                                    <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 to-purple-500"></div>
                                                    {trackingData.statusHistory.map((status, index) => (
                                                        <div key={index} className="relative pl-12 pb-6 last:pb-0">
                                                            <div className="absolute left-0 w-8 h-8 bg-white border-4 border-blue-500 rounded-full flex items-center justify-center">
                                                                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                                            </div>
                                                            <div className="bg-white border-2 border-slate-200 rounded-xl p-4 hover:border-blue-300 transition-all">
                                                                <p className="font-bold text-slate-800">{status.status}</p>
                                                                <p className="text-sm text-slate-600 mt-1">{new Date(status.timestamp).toLocaleString()}</p>
                                                                {status.note && (
                                                                    <p className="text-sm text-slate-500 mt-2 italic">{status.note}</p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="text-center py-8 text-slate-500">
                                                    <Truck size={48} className="mx-auto mb-3 opacity-50" />
                                                    <p>No tracking updates available yet</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Order Cancellation Modal */}
                    <AnimatePresence>
                        {showCancelModal && selectedOrder && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
                                onClick={() => setShowCancelModal(false)}
                            >
                                <motion.div
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.9, opacity: 0 }}
                                    className="bg-white rounded-2xl shadow-2xl max-w-md w-full"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <div className="p-6 border-b border-slate-200">
                                        <div className="flex justify-between items-center">
                                            <h3 className="text-2xl font-black text-slate-800">Cancel Order</h3>
                                            <button
                                                onClick={() => setShowCancelModal(false)}
                                                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                                            >
                                                <XCircle size={24} className="text-slate-400" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="p-6">
                                        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl">
                                            <p className="text-sm text-red-800">
                                                <strong>Warning:</strong> This action cannot be undone. Your order will be cancelled and stock will be restored.
                                            </p>
                                        </div>

                                        <div className="mb-6">
                                            <label className="block text-sm font-bold text-slate-700 mb-2">
                                                Reason for Cancellation *
                                            </label>
                                            <select
                                                value={cancelReason}
                                                onChange={(e) => setCancelReason(e.target.value)}
                                                className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
                                            >
                                                <option value="">Select a reason...</option>
                                                <option value="Changed my mind">Changed my mind</option>
                                                <option value="Found better price elsewhere">Found better price elsewhere</option>
                                                <option value="Ordered by mistake">Ordered by mistake</option>
                                                <option value="Delivery time too long">Delivery time too long</option>
                                                <option value="Want to change items">Want to change items</option>
                                                <option value="Financial reasons">Financial reasons</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>

                                        <div className="flex gap-3">
                                            <button
                                                onClick={confirmCancelOrder}
                                                disabled={!cancelReason}
                                                className="flex-1 py-4 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-black text-sm tracking-wider uppercase hover:shadow-xl hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                                            >
                                                Confirm Cancellation
                                            </button>
                                            <button
                                                onClick={() => setShowCancelModal(false)}
                                                className="px-8 py-4 bg-white border-2 border-slate-200 text-slate-600 rounded-xl font-black text-sm tracking-wider uppercase hover:bg-slate-50 hover:border-slate-300 transition-all"
                                            >
                                                Keep Order
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
