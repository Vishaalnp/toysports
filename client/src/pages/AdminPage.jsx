import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useShop } from '../context/ShopContext';
import {
    Plus, Edit2, Trash2, Package, Search,
    X, Check, AlertCircle, Image as ImageIcon,
    LayoutGrid, List as ListIcon, TrendingUp,
    Users, ShoppingBag, DollarSign, ArrowUpRight,
    Bell, Calendar, Upload, FolderOpen,
    Filter, ChevronRight, MoreVertical, Star, CheckCircle2, Hash, AlertTriangle, Zap,
    Truck, FileText, Printer, Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import EnhancedAdminDashboard from '../components/admin/EnhancedAdminDashboard';
import { generateInvoice } from '../utils/invoiceGenerator';

const AdminPage = () => {
    const { products, addProduct, updateProduct, deleteProduct, orders, users, lastSynced, adminStats, fetchAdminStats, fetchAllOrders, fetchAllUsers, updateOrderStatus } = useShop();
    const [activeTab, setActiveTab] = useState('enhanced');
    const [inventoryCategory, setInventoryCategory] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isGalleryOpen, setIsGalleryOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState('table');
    const [isDragging, setIsDragging] = useState(false);
    const [productImages, setProductImages] = useState([]);
    const [primaryImageIndex, setPrimaryImageIndex] = useState(0);
    const fileInputRef = useRef(null);
    
    // Order management state
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showOrderModal, setShowOrderModal] = useState(false);
    const [orderStatus, setOrderStatus] = useState('');
    const [trackingNumber, setTrackingNumber] = useState('');
    const [courierName, setCourierName] = useState('');
    const [estimatedDelivery, setEstimatedDelivery] = useState('');
    const [statusNote, setStatusNote] = useState('');

    // Fetch admin data on mount only
    useEffect(() => {
        if (fetchAdminStats) fetchAdminStats();
        if (fetchAllOrders) fetchAllOrders();
        if (fetchAllUsers) fetchAllUsers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Real-time polling - refresh data every 30 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            if (fetchAdminStats) fetchAdminStats();
            if (fetchAllOrders) fetchAllOrders();
            if (fetchAllUsers) fetchAllUsers();
        }, 30000); // 30 seconds

        return () => clearInterval(interval);
    }, [fetchAdminStats, fetchAllOrders, fetchAllUsers]);

    // Mock data for fallback
    const mockUsers = useMemo(() => [
        { id: "1", name: "Alex Jones", email: "alex@example.com", avatar: "AJ", status: "online" },
        { id: "2", name: "Sarah Smith", email: "sarah@example.com", avatar: "SS", status: "offline" },
        { id: "3", name: "Mike Ross", email: "mike@example.com", avatar: "MR", status: "online" },
    ], []);

    const [formData, setFormData] = useState({
        name: '',
        price: '',
        originalPrice: '',
        category: 'Toys',
        description: '',
        image: 'https://placehold.co/400x400/png?text=Product',
        images: [],
        stock: 20,
        minStock: 10,
        sku: '',
        isNew: false,
        isTrending: false,
        features: '',
        // Specifications
        brand: '',
        ageRange: '',
        material: '',
        dimensions: '',
        weight: '',
        // Category specific fields
        batteryRequired: false,
        numberOfPlayers: '',
        skillLevel: '',
        warranty: ''
    });

    const stats = useMemo(() => [
        { 
            label: 'Total Revenue', 
            value: adminStats ? `₹${adminStats.totalRevenue.toFixed(2)}` : '₹0.00', 
            icon: DollarSign, 
            trend: '+12%', 
            color: 'blue' 
        },
        { 
            label: 'Low Stock', 
            value: adminStats ? adminStats.lowStockCount : products.filter(p => p.stock < 10).length, 
            icon: AlertCircle, 
            trend: 'Critical', 
            color: 'rose' 
        },
        { 
            label: 'Total Customers', 
            value: adminStats ? adminStats.totalCustomers : (users.length || 0), 
            icon: Users, 
            trend: adminStats ? `${adminStats.totalLogins} logins` : '+18%', 
            color: 'emerald' 
        },
        { 
            label: 'Total Orders', 
            value: adminStats ? adminStats.totalOrders : orders.length, 
            icon: ShoppingBag, 
            trend: 'All time', 
            color: 'amber' 
        },
    ], [users, products, adminStats, orders]);

    // Generate SKU
    const generateSKU = () => {
        const prefix = formData.category.substring(0, 3).toUpperCase();
        const timestamp = Date.now().toString().slice(-6);
        const random = Math.random().toString(36).substring(2, 5).toUpperCase();
        return `${prefix}-${timestamp}-${random}`;
    };

    // Compress image
    const compressImage = (file) => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;
                    
                    // Max dimensions
                    const maxSize = 1200;
                    if (width > height && width > maxSize) {
                        height = (height * maxSize) / width;
                        width = maxSize;
                    } else if (height > maxSize) {
                        width = (width * maxSize) / height;
                        height = maxSize;
                    }
                    
                    canvas.width = width;
                    canvas.height = height;
                    
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);
                    
                    canvas.toBlob((blob) => {
                        const reader = new FileReader();
                        reader.onloadend = () => resolve(reader.result);
                        reader.readAsDataURL(blob);
                    }, 'image/jpeg', 0.85);
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    };

    // Handle image upload
    const handleImageUpload = async (files) => {
        const fileArray = Array.from(files);
        const validFiles = fileArray.filter(file => file.type.startsWith('image/'));
        
        if (validFiles.length === 0) {
            alert('Please select valid image files');
            return;
        }
        
        const compressedImages = await Promise.all(
            validFiles.map(file => compressImage(file))
        );
        
        setProductImages(prev => [...prev, ...compressedImages]);
    };

    // Drag and drop handlers
    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = async (e) => {
        e.preventDefault();
        setIsDragging(false);
        const files = e.dataTransfer.files;
        await handleImageUpload(files);
    };

    const removeImage = (index) => {
        setProductImages(prev => prev.filter((_, i) => i !== index));
        if (primaryImageIndex >= productImages.length - 1) {
            setPrimaryImageIndex(Math.max(0, productImages.length - 2));
        }
    };

    const handleOpenModal = (product = null) => {
        if (product) {
            setEditingProduct(product);
            setFormData({
                ...product,
                features: product.features ? product.features.join(', ') : '',
                minStock: product.minStock || 10,
                sku: product.sku || generateSKU(),
                originalPrice: product.originalPrice || '',
                brand: product.brand || '',
                ageRange: product.ageRange || '',
                material: product.material || '',
                dimensions: product.dimensions || '',
                weight: product.weight || '',
                batteryRequired: product.batteryRequired || false,
                numberOfPlayers: product.numberOfPlayers || '',
                skillLevel: product.skillLevel || '',
                warranty: product.warranty || ''
            });
            setProductImages(product.images || [product.image]);
            setPrimaryImageIndex(0);
        } else {
            setEditingProduct(null);
            const newSKU = generateSKU();
            setFormData({
                name: '', price: '', originalPrice: '', category: 'Toys', description: '',
                image: 'https://placehold.co/400x400/png?text=Product',
                images: [],
                stock: 20, minStock: 10, sku: newSKU, isNew: false, features: '',
                brand: '', ageRange: '', material: '', dimensions: '', weight: '',
                batteryRequired: false, numberOfPlayers: '', skillLevel: '', warranty: ''
            });
            setProductImages([]);
            setPrimaryImageIndex(0);
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const productData = {
            ...formData,
            price: Number(formData.price),
            stock: Number(formData.stock),
            minStock: Number(formData.minStock),
            features: formData.features.split(',').map(f => f.trim()).filter(f => f),
            image: productImages.length > 0 ? productImages[primaryImageIndex] : formData.image,
            images: productImages.length > 0 ? productImages : [formData.image]
        };
        
        try {
            if (editingProduct) {
                await updateProduct({ ...productData, id: editingProduct.id || editingProduct._id });
            } else {
                await addProduct(productData);
            }
            setIsModalOpen(false);
            setProductImages([]);
            setPrimaryImageIndex(0);
        } catch (error) {
            console.error('Submit error:', error);
            // Error already handled in context, just log here
        }
    };

    // Order management handlers
    const handleViewOrder = (order) => {
        setSelectedOrder(order);
        setOrderStatus(order.orderStatus || 'Pending');
        setTrackingNumber(order.trackingNumber || '');
        setCourierName(order.courierName || '');
        setEstimatedDelivery(order.estimatedDelivery ? new Date(order.estimatedDelivery).toISOString().split('T')[0] : '');
        setStatusNote('');
        setShowOrderModal(true);
    };

    const handleUpdateOrderStatus = async () => {
        if (!selectedOrder || !orderStatus) return;
        
        const statusData = {
            orderStatus,
            note: statusNote || `Order status updated to ${orderStatus}`
        };
        
        if (trackingNumber) statusData.trackingNumber = trackingNumber;
        if (courierName) statusData.courierName = courierName;
        if (estimatedDelivery) statusData.estimatedDelivery = estimatedDelivery;
        
        try {
            await updateOrderStatus(selectedOrder._id, statusData);
            setShowOrderModal(false);
            setSelectedOrder(null);
            // Refresh orders
            if (fetchAllOrders) fetchAllOrders();
        } catch (error) {
            console.error('Error updating order status:', error);
        }
    };

    const handlePrintInvoice = (order) => {
        generateInvoice(order);
    };

    const filteredProducts = products.filter(p =>
        (inventoryCategory === 'All' || p.category === inventoryCategory) &&
        (p.name.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="min-h-screen bg-slate-50/50 pt-24 pb-12">
            <div className="container mx-auto px-6 max-w-7xl">

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Admin Console</h1>
                        <p className="text-slate-500 text-sm mt-1">Manage your store inventory and view performance.</p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-4">
                        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-slate-200 shadow-sm">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                Live Sync: {lastSynced?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </span>
                        </div>
                        <div className="flex items-center bg-white p-1 rounded-xl shadow-sm border border-slate-200">
                            <button
                                onClick={() => setActiveTab('enhanced')}
                                className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${activeTab === 'enhanced' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'}`}
                            >
                                <Zap size={16} />
                                Command
                            </button>
                            <button
                                onClick={() => setActiveTab('inventory')}
                                className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'inventory' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'}`}
                            >
                                Inventory
                            </button>
                            <button
                                onClick={() => setActiveTab('orders')}
                                className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'orders' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'}`}
                            >
                                Orders
                            </button>
                            <button
                                onClick={() => setActiveTab('alerts')}
                                className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all relative ${activeTab === 'alerts' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'}`}
                            >
                                Alerts
                                {adminStats && (adminStats.lowStockCount > 0 || adminStats.outOfStockCount > 0) && (
                                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                                        {adminStats.lowStockCount + adminStats.outOfStockCount}
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    {activeTab === 'enhanced' ? (
                        <EnhancedAdminDashboard />
                    ) : activeTab === 'dashboard' ? (
                        <motion.div
                            key="dashboard"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-8"
                        >
                            {/* Stats Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {stats.map((stat) => (
                                    <div key={stat.label} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className={`p-3 rounded-xl bg-slate-50 text-slate-700`}>
                                                <stat.icon size={20} />
                                            </div>
                                            <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">{stat.trend}</span>
                                        </div>
                                        <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{stat.label}</p>
                                        <h3 className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</h3>
                                    </div>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                {/* Activity Card */}
                                <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                                    <div className="flex justify-between items-center mb-8">
                                        <h2 className="text-lg font-bold text-slate-900">Inventory Health</h2>
                                        <div className="flex gap-2">
                                            {['Toys', 'Sports', 'Cards', 'Gifts'].map(cat => (
                                                <div key={cat} className="flex items-center gap-1.5 px-3 py-1 bg-slate-50 rounded-lg border border-slate-100">
                                                    <span className="text-[10px] font-black text-slate-400 uppercase">{cat}</span>
                                                    <span className="text-xs font-bold text-slate-700">{products.filter(p => p.category === cat).length}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* User Sidebar */}
                                <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                                    <h2 className="text-lg font-bold text-slate-900 mb-6">Online Team</h2>
                                    <div className="space-y-5">
                                        {mockUsers.map((user) => (
                                            <div key={user.id} className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="relative">
                                                        <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-xs font-bold ring-2 ring-white">
                                                            {user.avatar}
                                                        </div>
                                                        <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${user.status === 'online' ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                                                        <p className="text-[11px] text-slate-500">{user.email}</p>
                                                    </div>
                                                </div>
                                                <button className="p-1.5 text-slate-400 hover:text-slate-600 transition-colors">
                                                    <MoreVertical size={16} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ) : activeTab === 'inventory' ? (
                        <motion.div
                            key="inventory"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-6"
                        >
                            {/* Toolbar */}
                            <div className="flex flex-col lg:flex-row gap-4 justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                                <div className="flex items-center gap-4 w-full lg:w-auto">
                                    <div className="relative flex-grow lg:w-80">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                        <input
                                            type="text"
                                            placeholder="Search products..."
                                            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/5 transition-all"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                    </div>
                                    <div className="flex bg-slate-50 p-1 rounded-lg border border-slate-200">
                                        <button onClick={() => setViewMode('table')} className={`p-1.5 rounded-md transition-all ${viewMode === 'table' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}>
                                            <ListIcon size={18} />
                                        </button>
                                        <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}>
                                            <LayoutGrid size={18} />
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 w-full lg:w-auto">
                                    <select
                                        className="bg-slate-50 border border-slate-200 text-sm font-semibold px-4 py-2 rounded-xl focus:outline-none"
                                        value={inventoryCategory}
                                        onChange={(e) => setInventoryCategory(e.target.value)}
                                    >
                                        {['All', 'Toys', 'Sports', 'Cards', 'Gifts'].map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                    <button
                                        onClick={() => handleOpenModal()}
                                        className="flex-grow lg:flex-none flex items-center justify-center gap-2 bg-slate-900 text-white px-6 py-2 rounded-xl text-sm font-bold hover:bg-slate-800 transition-all shadow-md active:scale-95"
                                    >
                                        <Plus size={18} /> Add Product
                                    </button>
                                </div>
                            </div>

                            {/* Inventory Layout */}
                            {viewMode === 'table' ? (
                                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left">
                                            <thead>
                                                <tr className="bg-slate-50/50 border-b border-slate-200">
                                                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Product</th>
                                                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Trending</th>
                                                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Category</th>
                                                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Stock</th>
                                                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Price</th>
                                                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {filteredProducts.map((p, index) => {
                                                    const uniqueKey = p._id || p.id || `product-table-${index}`;
                                                    return (
                                                        <tr key={uniqueKey} className="hover:bg-slate-50/30 transition-colors">
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center p-1 border border-slate-200 overflow-hidden">
                                                                    <img src={p.image} alt="" className="w-full h-full object-contain mix-blend-multiply" />
                                                                </div>
                                                                <div>
                                                                    <p className="text-sm font-bold text-slate-900">{p.name || 'Unnamed Product'}</p>
                                                                    <p className="text-xs text-slate-500">ID: {String(p.id || p._id || '').slice(-4).toUpperCase()}</p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 text-center">
                                                            <button
                                                                onClick={() => updateProduct({ ...p, isTrending: !p.isTrending, id: p.id || p._id })}
                                                                className={`p-2 rounded-full transition-all ${p.isTrending ? 'text-amber-500 bg-amber-50' : 'text-slate-300 hover:text-slate-400'}`}
                                                            >
                                                                <Star size={18} className={p.isTrending ? 'fill-current' : ''} />
                                                            </button>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                                                                {p.category}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                                    <div
                                                                        className={`h-full ${p.stock < 10 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                                                        style={{ width: `${Math.min((p.stock / 40) * 100, 100)}%` }}
                                                                    ></div>
                                                                </div>
                                                                <span className={`text-[11px] font-bold ${p.stock < 10 ? 'text-amber-600' : 'text-slate-500'}`}>{p.stock}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 text-sm font-bold text-slate-900">₹{p.price}</td>
                                                        <td className="px-6 py-4 text-right">
                                                            <div className="flex justify-end gap-2">
                                                                <button onClick={() => handleOpenModal(p)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"><Edit2 size={16} /></button>
                                                                <button onClick={() => deleteProduct(p.id || p._id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"><Trash2 size={16} /></button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                    {filteredProducts.map((p, index) => {
                                        const uniqueKey = p._id || p.id || `product-grid-${index}`;
                                        return (
                                            <div key={uniqueKey} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all group">
                                            <div className="aspect-square bg-slate-50 rounded-xl flex items-center justify-center p-6 mb-4 relative overflow-hidden">
                                                <img src={p.image} alt="" className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-500" />
                                                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1.5 z-10">
                                                    <button
                                                        onClick={() => updateProduct({ ...p, isTrending: !p.isTrending, id: p.id || p._id })}
                                                        className={`p-2 backdrop-blur shadow-sm rounded-lg transition-all ${p.isTrending ? 'bg-amber-500 text-white' : 'bg-white/90 text-slate-700 hover:bg-slate-900 hover:text-white'}`}
                                                    >
                                                        <Star size={14} className={p.isTrending ? 'fill-current' : ''} />
                                                    </button>
                                                    <button onClick={() => handleOpenModal(p)} className="p-2 bg-white/90 backdrop-blur shadow-sm rounded-lg text-slate-700 hover:bg-slate-900 hover:text-white transition-all"><Edit2 size={14} /></button>
                                                </div>
                                                {p.isTrending && (
                                                    <div className="absolute top-2 left-2 px-2 py-0.5 bg-amber-500 text-white text-[8px] font-black uppercase rounded-md tracking-widest shadow-sm">Trending</div>
                                                )}
                                            </div>
                                            <p className="text-xs font-semibold text-slate-400 mb-1">{p.category}</p>
                                            <h3 className="font-bold text-slate-900 line-clamp-1 mb-2">{p.name}</h3>
                                            <div className="flex justify-between items-center pt-2 border-t border-slate-50">
                                                <p className="text-sm font-bold text-slate-900">₹{p.price}</p>
                                                <span className={`text-[10px] font-bold ${p.stock < 10 ? 'text-amber-600' : 'text-emerald-600'}`}>{p.stock} in stock</span>
                                            </div>
                                        </div>
                                        );
                                    })}
                                </div>
                            )}
                        </motion.div>
                    ) : activeTab === 'orders' ? (
                        <motion.div
                            key="orders"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-6"
                        >
                            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                                <div className="p-6 border-b border-slate-100">
                                    <h2 className="text-xl font-bold text-slate-900">All Orders</h2>
                                    <p className="text-sm text-slate-500 mt-1">Manage customer orders and track deliveries</p>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-slate-50 border-b border-slate-100">
                                            <tr>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Order ID</th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Customer</th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Items</th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Total</th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Payment</th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {orders && orders.length > 0 ? orders.map((order, index) => {
                                                const uniqueKey = order._id || order.id || `order-${index}`;
                                                const status = order.orderStatus || (order.isDelivered ? 'Delivered' : order.isPaid ? 'Payment Confirmed' : 'Pending');
                                                
                                                // Determine status color
                                                let statusColor = 'bg-yellow-100 text-yellow-800';
                                                if (status === 'Delivered') statusColor = 'bg-green-100 text-green-800';
                                                else if (status === 'Cancelled') statusColor = 'bg-red-100 text-red-800';
                                                else if (status === 'Shipped' || status === 'Out for Delivery') statusColor = 'bg-blue-100 text-blue-800';
                                                else if (status === 'Processing' || status === 'Packed') statusColor = 'bg-purple-100 text-purple-800';
                                                else if (status === 'Payment Confirmed') statusColor = 'bg-cyan-100 text-cyan-800';
                                                
                                                return (
                                                    <tr key={uniqueKey} className="hover:bg-slate-50/30 transition-colors">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div>
                                                            <span className="text-sm font-mono font-semibold text-slate-900">
                                                                #{(order._id || order.id).slice(-8).toUpperCase()}
                                                            </span>
                                                            {order.invoiceNumber && (
                                                                <p className="text-xs text-slate-500 mt-0.5">INV: {order.invoiceNumber}</p>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div>
                                                            <div className="text-sm font-semibold text-slate-900">
                                                                {order.user?.name || 'Unknown'}
                                                            </div>
                                                            <div className="text-xs text-slate-500">
                                                                {order.user?.email || ''}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="max-w-md">
                                                            {order.orderItems && order.orderItems.length > 0 ? (
                                                                <div className="space-y-1.5">
                                                                    {order.orderItems.slice(0, 2).map((item, idx) => (
                                                                        <div key={idx} className="flex items-center gap-2 text-sm">
                                                                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-slate-700 font-bold text-xs">
                                                                                {item.quantity}
                                                                            </span>
                                                                            <span className="text-slate-700 font-medium truncate">
                                                                                {item.name || item.product?.name || 'Product'}
                                                                            </span>
                                                                        </div>
                                                                    ))}
                                                                    {order.orderItems.length > 2 && (
                                                                        <p className="text-xs text-slate-500 pl-8">+{order.orderItems.length - 2} more</p>
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <span className="text-sm font-semibold text-slate-700">
                                                                    {order.items || 0} items
                                                                </span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className="text-sm font-bold text-emerald-600">
                                                            ₹{order.totalPrice?.toFixed(2) || order.amount}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className="text-xs font-semibold text-slate-600">
                                                            {order.paymentMethod || 'N/A'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="space-y-1">
                                                            <span className={`px-2 py-1 text-xs font-bold rounded-full ${statusColor}`}>
                                                                {status}
                                                            </span>
                                                            {order.trackingNumber && (
                                                                <p className="text-xs text-slate-500">
                                                                    <Truck className="inline mr-1" size={10} />
                                                                    {order.trackingNumber}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                                        {new Date(order.createdAt || order.date).toLocaleDateString()}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={() => handleViewOrder(order)}
                                                                className="p-2 hover:bg-blue-50 rounded-lg transition-colors group"
                                                                title="Update Status"
                                                            >
                                                                <Eye size={18} className="text-slate-400 group-hover:text-blue-600" />
                                                            </button>
                                                            <button
                                                                onClick={() => handlePrintInvoice(order)}
                                                                className="p-2 hover:bg-green-50 rounded-lg transition-colors group"
                                                                title="Print Invoice"
                                                            >
                                                                <Printer size={18} className="text-slate-400 group-hover:text-green-600" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                                );
                                            }) : (
                                                <tr>
                                                    <td colSpan="8" className="px-6 py-12 text-center text-slate-500">
                                                        No orders yet
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </motion.div>
                    ) : activeTab === 'alerts' ? (
                        <motion.div
                            key="alerts"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-6"
                        >
                            {/* Out of Stock Alert */}
                            {adminStats && adminStats.outOfStockProducts && adminStats.outOfStockProducts.length > 0 && (
                                <div className="bg-red-50 border-2 border-red-200 rounded-3xl p-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center">
                                            <AlertCircle className="w-6 h-6 text-red-600" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-red-900">Out of Stock</h3>
                                            <p className="text-sm text-red-700">{adminStats.outOfStockProducts.length} products need immediate attention</p>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        {adminStats.outOfStockProducts.map((product, index) => {
                                            const uniqueKey = product._id || product.id || `out-stock-${index}`;
                                            return (
                                                <div key={uniqueKey} className="bg-white rounded-xl p-4 flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <img
                                                        src={product.image}
                                                        alt={product.name}
                                                        className="w-12 h-12 object-cover rounded-lg"
                                                    />
                                                    <div>
                                                        <h4 className="font-bold text-slate-900">{product.name}</h4>
                                                        <p className="text-sm text-slate-500">{product.category}</p>
                                                    </div>
                                                </div>
                                                <span className="px-3 py-1 bg-red-100 text-red-800 text-xs font-bold rounded-full">
                                                    0 in stock
                                                </span>
                                            </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Low Stock Alert */}
                            {adminStats && adminStats.lowStockProducts && adminStats.lowStockProducts.length > 0 && (
                                <div className="bg-yellow-50 border-2 border-yellow-200 rounded-3xl p-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-12 h-12 rounded-2xl bg-yellow-500/10 flex items-center justify-center">
                                            <Package className="w-6 h-6 text-yellow-600" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-yellow-900">Low Stock Warning</h3>
                                            <p className="text-sm text-yellow-700">{adminStats.lowStockProducts.length} products running low</p>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        {adminStats.lowStockProducts.map((product, index) => {
                                            const uniqueKey = product._id || product.id || `low-stock-${index}`;
                                            return (
                                                <div key={uniqueKey} className="bg-white rounded-xl p-4 flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <img
                                                        src={product.image}
                                                        alt={product.name}
                                                        className="w-12 h-12 object-cover rounded-lg"
                                                    />
                                                    <div>
                                                        <h4 className="font-bold text-slate-900">{product.name}</h4>
                                                        <p className="text-sm text-slate-500">{product.category}</p>
                                                    </div>
                                                </div>
                                                <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-bold rounded-full">
                                                    {product.stock} left
                                                </span>
                                            </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {(!adminStats || ((!adminStats.outOfStockProducts || adminStats.outOfStockProducts.length === 0) && (!adminStats.lowStockProducts || adminStats.lowStockProducts.length === 0))) && (
                                <div className="bg-green-50 border-2 border-green-200 rounded-3xl p-12 text-center">
                                    <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                                        <CheckCircle2 className="w-8 h-8 text-green-600" />
                                    </div>
                                    <h3 className="text-xl font-bold text-green-900 mb-2">All Good!</h3>
                                    <p className="text-green-700">No stock alerts at the moment</p>
                                </div>
                            )}
                        </motion.div>
                    ) : null}
                </AnimatePresence>
            </div>

            {/* Enhanced Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 backdrop-blur-sm bg-slate-900/20">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="p-8">
                                <div className="flex justify-between items-center mb-8">
                                    <div>
                                        <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
                                        <p className="text-sm text-slate-500 font-semibold mt-1">Manage inventory and product details</p>
                                    </div>
                                    <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-all"><X size={20} /></button>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    {/* Product Images Section */}
                                    <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 rounded-2xl p-6 border border-slate-200">
                                        <label className="text-xs font-black text-slate-700 uppercase tracking-widest mb-4 flex items-center gap-2">
                                            <ImageIcon size={16} className="text-spectra-cyan" />
                                            Product Images
                                        </label>
                                        
                                        {/* Drag and Drop Area */}
                                        <div
                                            onDragOver={handleDragOver}
                                            onDragLeave={handleDragLeave}
                                            onDrop={handleDrop}
                                            className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
                                                isDragging ? 'border-spectra-cyan bg-spectra-cyan/5 scale-105' : 'border-slate-300 hover:border-slate-400'
                                            }`}
                                            onClick={() => fileInputRef.current?.click()}
                                        >
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept="image/*"
                                                multiple
                                                onChange={(e) => handleImageUpload(e.target.files)}
                                                className="hidden"
                                            />
                                            <Upload size={32} className="mx-auto mb-3 text-slate-400" />
                                            <p className="text-sm font-bold text-slate-600 mb-1">Drag & drop images or click to browse</p>
                                            <p className="text-xs text-slate-400 font-medium">JPG, PNG, GIF up to 5MB • Add multiple images • Auto-compressed</p>
                                            <p className="text-xs text-blue-600 font-bold mt-2">💡 Tip: Upload 3-5 images for best product showcase</p>
                                        </div>

                                        {/* Image Preview Grid */}
                                        {productImages.length > 0 && (
                                            <div className="grid grid-cols-4 gap-4 mt-4">
                                                {productImages.map((img, index) => (
                                                    <motion.div
                                                        key={index}
                                                        initial={{ opacity: 0, scale: 0.8 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        className="relative group"
                                                    >
                                                        <div className={`relative rounded-xl overflow-hidden border-2 ${primaryImageIndex === index ? 'border-spectra-cyan shadow-lg' : 'border-slate-200'}`}>
                                                            <img src={img} alt={`Product ${index + 1}`} className="w-full h-24 object-cover" />
                                                            {primaryImageIndex === index && (
                                                                <div className="absolute top-1 left-1 bg-spectra-cyan text-white text-xs font-black px-2 py-0.5 rounded">PRIMARY</div>
                                                            )}
                                                            <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    removeImage(index);
                                                                }}
                                                                className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                                            >
                                                                <X size={14} />
                                                            </button>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => setPrimaryImageIndex(index)}
                                                            className="w-full mt-1 text-xs font-bold text-slate-600 hover:text-spectra-cyan transition-colors"
                                                        >
                                                            {primaryImageIndex === index ? '★ Primary' : 'Set Primary'}
                                                        </button>
                                                    </motion.div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        {/* Basic Info */}
                                        <div className="col-span-2">
                                            <label className="block text-xs font-black text-slate-700 uppercase tracking-widest mb-2">Product Name</label>
                                            <input required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-spectra-cyan/20 focus:border-spectra-cyan outline-none transition-all" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Enter product name" />
                                        </div>

                                        {/* Stock Management Section */}
                                        <div className="col-span-2 bg-gradient-to-br from-amber-50 to-orange-50/50 rounded-2xl p-6 border border-amber-200">
                                            <h3 className="text-xs font-black text-amber-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                                                <Package size={16} className="text-amber-600" />
                                                Stock Management
                                            </h3>
                                            <div className="grid grid-cols-3 gap-4">
                                                <div>
                                                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2 flex items-center gap-1">
                                                        <Hash size={12} />
                                                        SKU
                                                    </label>
                                                    <div className="relative">
                                                        <input 
                                                            className="w-full bg-white border border-amber-200 rounded-xl px-3 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-amber-400/20 focus:border-amber-400 outline-none transition-all" 
                                                            value={formData.sku} 
                                                            onChange={(e) => setFormData({ ...formData, sku: e.target.value })} 
                                                            placeholder="AUTO"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => setFormData({ ...formData, sku: generateSKU() })}
                                                            className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-amber-600 hover:text-amber-700"
                                                        >
                                                            GEN
                                                        </button>
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Total Stock</label>
                                                    <input 
                                                        required 
                                                        type="number" 
                                                        min="0"
                                                        className="w-full bg-white border border-amber-200 rounded-xl px-3 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-amber-400/20 focus:border-amber-400 outline-none transition-all" 
                                                        value={formData.stock} 
                                                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })} 
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Min. Threshold</label>
                                                    <input 
                                                        type="number" 
                                                        min="0"
                                                        className="w-full bg-white border border-amber-200 rounded-xl px-3 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-amber-400/20 focus:border-amber-400 outline-none transition-all" 
                                                        value={formData.minStock} 
                                                        onChange={(e) => setFormData({ ...formData, minStock: e.target.value })} 
                                                    />
                                                </div>
                                            </div>
                                            
                                            {/* Low Stock Warning */}
                                            {formData.stock && formData.minStock && Number(formData.stock) <= Number(formData.minStock) && (
                                                <motion.div 
                                                    initial={{ opacity: 0, y: -10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    className="mt-4 bg-red-100 border border-red-300 rounded-xl p-3 flex items-center gap-3"
                                                >
                                                    <AlertTriangle size={18} className="text-red-600 flex-shrink-0" />
                                                    <div>
                                                        <p className="text-xs font-black text-red-900 uppercase tracking-wider">Low Stock Alert</p>
                                                        <p className="text-xs text-red-700 font-medium mt-0.5">Stock is at or below minimum threshold</p>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-xs font-black text-slate-700 uppercase tracking-widest mb-2">Sale Price (₹)</label>
                                            <input required type="number" min="0" step="0.01" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-spectra-cyan/20 focus:border-spectra-cyan outline-none transition-all" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} placeholder="0.00" />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-black text-slate-700 uppercase tracking-widest mb-2">Original Price (₹)</label>
                                            <input type="number" min="0" step="0.01" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-spectra-cyan/20 focus:border-spectra-cyan outline-none transition-all" value={formData.originalPrice} onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })} placeholder="Optional - for discount display" />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-black text-slate-700 uppercase tracking-widest mb-2">Category</label>
                                            <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-spectra-cyan/20 focus:border-spectra-cyan outline-none transition-all appearance-none" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
                                                {['Toys', 'Sports', 'Cards', 'Gifts'].map(c => <option key={c} value={c}>{c}</option>)}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-black text-slate-700 uppercase tracking-widest mb-2">Brand</label>
                                            <input className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-spectra-cyan/20 focus:border-spectra-cyan outline-none transition-all" value={formData.brand} onChange={(e) => setFormData({ ...formData, brand: e.target.value })} placeholder="e.g., LEGO, Nike, Pokemon" />
                                        </div>

                                        <div className="col-span-2">
                                            <label className="block text-xs font-black text-slate-700 uppercase tracking-widest mb-2">Description</label>
                                            <textarea 
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-spectra-cyan/20 focus:border-spectra-cyan outline-none transition-all resize-none" 
                                                value={formData.description || ''} 
                                                onChange={(e) => setFormData({ ...formData, description: e.target.value })} 
                                                rows="4"
                                                placeholder="Detailed product description shown on product page..."
                                            />
                                        </div>

                                        <div className="col-span-2">
                                            <label className="block text-xs font-black text-slate-700 uppercase tracking-widest mb-2">Key Features (comma separated)</label>
                                            <textarea 
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-spectra-cyan/20 focus:border-spectra-cyan outline-none transition-all resize-none" 
                                                value={formData.features} 
                                                onChange={(e) => setFormData({ ...formData, features: e.target.value })} 
                                                rows="3"
                                                placeholder="Feature 1, Feature 2, Feature 3 (shown as bullet points on product page)"
                                            />
                                        </div>

                                        {/* Product Specifications Section */}
                                        <div className="col-span-2 bg-gradient-to-br from-blue-50 to-cyan-50/50 rounded-2xl p-6 border border-blue-200">
                                            <h3 className="text-xs font-black text-blue-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                                                <Package size={16} className="text-blue-600" />
                                                Product Specifications
                                            </h3>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Age Range</label>
                                                    <input 
                                                        className="w-full bg-white border border-blue-200 rounded-xl px-3 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400 outline-none transition-all" 
                                                        value={formData.ageRange} 
                                                        onChange={(e) => setFormData({ ...formData, ageRange: e.target.value })} 
                                                        placeholder="e.g., 3-6 years, 8+"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Material</label>
                                                    <input 
                                                        className="w-full bg-white border border-blue-200 rounded-xl px-3 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400 outline-none transition-all" 
                                                        value={formData.material} 
                                                        onChange={(e) => setFormData({ ...formData, material: e.target.value })} 
                                                        placeholder="e.g., Plastic, Wood, Fabric"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Dimensions (L×W×H)</label>
                                                    <input 
                                                        className="w-full bg-white border border-blue-200 rounded-xl px-3 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400 outline-none transition-all" 
                                                        value={formData.dimensions} 
                                                        onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })} 
                                                        placeholder="e.g., 20×15×10 cm"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Weight</label>
                                                    <input 
                                                        className="w-full bg-white border border-blue-200 rounded-xl px-3 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400 outline-none transition-all" 
                                                        value={formData.weight} 
                                                        onChange={(e) => setFormData({ ...formData, weight: e.target.value })} 
                                                        placeholder="e.g., 500g, 1.2kg"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Warranty Period</label>
                                                    <input 
                                                        className="w-full bg-white border border-blue-200 rounded-xl px-3 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-blue-400/20 focus:border-blue-400 outline-none transition-all" 
                                                        value={formData.warranty} 
                                                        onChange={(e) => setFormData({ ...formData, warranty: e.target.value })} 
                                                        placeholder="e.g., 1 Year, 6 Months"
                                                    />
                                                </div>
                                                <div className="flex items-center">
                                                    <label className="flex items-center gap-3 cursor-pointer group">
                                                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${formData.batteryRequired ? 'bg-blue-500 border-blue-500' : 'border-slate-300 group-hover:border-slate-400'}`}>
                                                            {formData.batteryRequired && <Check size={12} className="text-white" strokeWidth={4} />}
                                                        </div>
                                                        <input type="checkbox" className="hidden" checked={formData.batteryRequired} onChange={(e) => setFormData({ ...formData, batteryRequired: e.target.checked })} />
                                                        <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Battery Required</span>
                                                    </label>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Category Specific Fields */}
                                        {(formData.category === 'Sports' || formData.category === 'Cards') && (
                                            <div className="col-span-2 bg-gradient-to-br from-emerald-50 to-green-50/50 rounded-2xl p-6 border border-emerald-200">
                                                <h3 className="text-xs font-black text-emerald-900 uppercase tracking-widest mb-4">Category Specific</h3>
                                                <div className="grid grid-cols-2 gap-4">
                                                    {formData.category === 'Sports' && (
                                                        <div>
                                                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Skill Level</label>
                                                            <select 
                                                                className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-emerald-400/20 focus:border-emerald-400 outline-none transition-all"
                                                                value={formData.skillLevel}
                                                                onChange={(e) => setFormData({ ...formData, skillLevel: e.target.value })}
                                                            >
                                                                <option value="">Select Level</option>
                                                                <option value="Beginner">Beginner</option>
                                                                <option value="Intermediate">Intermediate</option>
                                                                <option value="Advanced">Advanced</option>
                                                                <option value="Professional">Professional</option>
                                                            </select>
                                                        </div>
                                                    )}
                                                    {formData.category === 'Cards' && (
                                                        <div>
                                                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Number of Players</label>
                                                            <input 
                                                                className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-emerald-400/20 focus:border-emerald-400 outline-none transition-all" 
                                                                value={formData.numberOfPlayers} 
                                                                onChange={(e) => setFormData({ ...formData, numberOfPlayers: e.target.value })} 
                                                                placeholder="e.g., 2-4, 1-6"
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        <div className="col-span-2 flex items-center gap-6 pt-2">
                                            <label className="flex items-center gap-3 cursor-pointer group">
                                                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${formData.isTrending ? 'bg-amber-500 border-amber-500' : 'border-slate-300 group-hover:border-slate-400'}`}>
                                                    {formData.isTrending && <Check size={12} className="text-white" strokeWidth={4} />}
                                                </div>
                                                <input type="checkbox" className="hidden" checked={formData.isTrending} onChange={(e) => setFormData({ ...formData, isTrending: e.target.checked })} />
                                                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider pt-0.5">Show in Trending</span>
                                            </label>
                                            <label className="flex items-center gap-3 cursor-pointer group">
                                                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${formData.isNew ? 'bg-blue-500 border-blue-500' : 'border-slate-300 group-hover:border-slate-400'}`}>
                                                    {formData.isNew && <Check size={12} className="text-white" strokeWidth={4} />}
                                                </div>
                                                <input type="checkbox" className="hidden" checked={formData.isNew} onChange={(e) => setFormData({ ...formData, isNew: e.target.checked })} />
                                                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider pt-0.5">Mark as New</span>
                                            </label>
                                        </div>
                                    </div>

                                    <div className="pt-4 flex gap-3 border-t border-slate-200">
                                        <button type="submit" className="flex-1 bg-slate-900 text-white py-4 rounded-xl font-black text-sm uppercase tracking-wider hover:bg-slate-800 transition-all shadow-lg active:scale-95">
                                            {editingProduct ? '✓ Update Product' : '+ Create Product'}
                                        </button>
                                        <button type="button" onClick={() => setIsModalOpen(false)} className="px-8 bg-slate-100 text-slate-600 py-4 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all">Cancel</button>
                                    </div>
                                </form>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Order Update Modal */}
            <AnimatePresence>
                {showOrderModal && selectedOrder && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto"
                        >
                            <div className="sticky top-0 bg-white p-6 border-b border-slate-200 z-10">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <h3 className="text-2xl font-black text-slate-800">Update Order Status</h3>
                                        <p className="text-slate-600 mt-1">Order #{selectedOrder._id.slice(-8).toUpperCase()}</p>
                                    </div>
                                    <button
                                        onClick={() => setShowOrderModal(false)}
                                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                                    >
                                        <X size={24} className="text-slate-400" />
                                    </button>
                                </div>
                            </div>

                            <div className="p-6 space-y-6">
                                {/* Order Details */}
                                <div className="bg-slate-50 rounded-xl p-4">
                                    <h4 className="font-bold text-slate-800 mb-3">Order Details</h4>
                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div>
                                            <p className="text-slate-500">Customer</p>
                                            <p className="font-semibold text-slate-800">{selectedOrder.user?.name || 'Unknown'}</p>
                                        </div>
                                        <div>
                                            <p className="text-slate-500">Total Amount</p>
                                            <p className="font-semibold text-emerald-600">₹{selectedOrder.totalPrice?.toFixed(2)}</p>
                                        </div>
                                        <div>
                                            <p className="text-slate-500">Payment Method</p>
                                            <p className="font-semibold text-slate-800">{selectedOrder.paymentMethod || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-slate-500">Order Date</p>
                                            <p className="font-semibold text-slate-800">{new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    
                                    {/* Order Items */}
                                    <div className="mt-4 pt-4 border-t border-slate-200">
                                        <p className="text-slate-500 text-sm mb-2">Items ({selectedOrder.orderItems?.length || 0})</p>
                                        <div className="space-y-2">
                                            {selectedOrder.orderItems?.map((item, idx) => (
                                                <div key={idx} className="flex justify-between text-sm">
                                                    <span className="text-slate-700">{item.quantity}x {item.name}</span>
                                                    <span className="font-semibold text-slate-800">₹{(item.price * item.quantity).toFixed(2)}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Status Update Form */}
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">
                                        Order Status *
                                    </label>
                                    <select
                                        value={orderStatus}
                                        onChange={(e) => setOrderStatus(e.target.value)}
                                        className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="Payment Confirmed">Payment Confirmed</option>
                                        <option value="Processing">Processing</option>
                                        <option value="Packed">Packed</option>
                                        <option value="Shipped">Shipped</option>
                                        <option value="Out for Delivery">Out for Delivery</option>
                                        <option value="Delivered">Delivered</option>
                                        <option value="Cancelled">Cancelled</option>
                                        <option value="Returned">Returned</option>
                                        <option value="Refunded">Refunded</option>
                                    </select>
                                </div>

                                {/* Tracking Information */}
                                {(orderStatus === 'Shipped' || orderStatus === 'Out for Delivery') && (
                                    <div className="space-y-4 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                                        <h4 className="font-bold text-slate-800 flex items-center gap-2">
                                            <Truck size={18} className="text-blue-600" />
                                            Shipping Information
                                        </h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-bold text-slate-700 mb-2">
                                                    Tracking Number
                                                </label>
                                                <input
                                                    type="text"
                                                    value={trackingNumber}
                                                    onChange={(e) => setTrackingNumber(e.target.value)}
                                                    placeholder="Enter tracking number"
                                                    className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-bold text-slate-700 mb-2">
                                                    Courier Name
                                                </label>
                                                <input
                                                    type="text"
                                                    value={courierName}
                                                    onChange={(e) => setCourierName(e.target.value)}
                                                    placeholder="e.g., Blue Dart, FedEx"
                                                    className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-2">
                                                Estimated Delivery
                                            </label>
                                            <input
                                                type="date"
                                                value={estimatedDelivery}
                                                onChange={(e) => setEstimatedDelivery(e.target.value)}
                                                className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Status Note */}
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">
                                        Status Note (Optional)
                                    </label>
                                    <textarea
                                        value={statusNote}
                                        onChange={(e) => setStatusNote(e.target.value)}
                                        placeholder="Add a note about this status update..."
                                        rows={3}
                                        className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors resize-none"
                                    />
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-3 pt-4 border-t border-slate-200">
                                    <button
                                        onClick={handleUpdateOrderStatus}
                                        className="flex-1 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-black text-sm tracking-wider uppercase hover:shadow-xl hover:scale-105 transition-all flex items-center justify-center gap-2"
                                    >
                                        <Check size={18} />
                                        Update Status
                                    </button>
                                    <button
                                        onClick={() => setShowOrderModal(false)}
                                        className="px-8 py-4 bg-white border-2 border-slate-200 text-slate-600 rounded-xl font-black text-sm tracking-wider uppercase hover:bg-slate-50 hover:border-slate-300 transition-all"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminPage;
