import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useShop } from '../../context/ShopContext';
import {
    DollarSign, Package, Users, ShoppingBag, TrendingUp,
    AlertCircle, Plus, Gift, BarChart3, Eye
} from 'lucide-react';

// Import new components
import SalesChart from './SalesChart';
import CategoryBreakdown from './CategoryBreakdown';
import LiveActivityFeed from './LiveActivityFeed';
import RealtimeNotifications from './RealtimeNotifications';
import OrderDetailsModal from './OrderDetailsModal';
import PromotionManager from './PromotionManager';

const EnhancedAdminDashboard = () => {
    const { products, orders, users, adminStats, fetchAdminStats } = useShop();
    const [notifications, setNotifications] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showPromotionModal, setShowPromotionModal] = useState(false);
    const [timeRange, setTimeRange] = useState('7d');

    useEffect(() => {
        if (fetchAdminStats) {
            fetchAdminStats();
        }
    }, [fetchAdminStats]);

    const addNotification = (notification) => {
        setNotifications(prev => [{
            id: Date.now(),
            ...notification
        }, ...prev].slice(0, 5));
    };

    const dismissNotification = (id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    const handleOrderClick = (order) => {
        setSelectedOrder(order);
    };

    const handleStatusUpdate = (orderId, newStatus) => {
        console.log('Updating order:', orderId, 'to status:', newStatus);
        // Implement actual status update logic here
    };

    // Calculate live metrics
    const liveMetrics = {
        totalRevenue: adminStats?.totalRevenue || orders.reduce((sum, o) => sum + (o.totalPrice || o.amount || 0), 0),
        totalOrders: adminStats?.totalOrders || orders.length,
        totalCustomers: adminStats?.totalCustomers || users.length,
        lowStock: adminStats?.lowStockCount || products.filter(p => p.stock > 0 && p.stock <= (p.minStock || 10)).length,
        avgOrderValue: orders.length > 0 ? (adminStats?.totalRevenue || 0) / orders.length : 0,
        conversionRate: 12.5 // Mock data
    };

    const dashboardStats = [
        {
            label: 'Total Revenue',
            value: `₹${liveMetrics.totalRevenue.toFixed(2)}`,
            change: '+12.5%',
            trend: 'up',
            icon: DollarSign,
            color: 'blue',
            bgColor: 'bg-blue-50',
            textColor: 'text-blue-600'
        },
        {
            label: 'Total Orders',
            value: liveMetrics.totalOrders,
            change: '+8.2%',
            trend: 'up',
            icon: ShoppingBag,
            color: 'emerald',
            bgColor: 'bg-emerald-50',
            textColor: 'text-emerald-600'
        },
        {
            label: 'Customers',
            value: liveMetrics.totalCustomers,
            change: '+15.3%',
            trend: 'up',
            icon: Users,
            color: 'purple',
            bgColor: 'bg-purple-50',
            textColor: 'text-purple-600'
        },
        {
            label: 'Low Stock',
            value: liveMetrics.lowStock,
            change: 'Critical',
            trend: 'warning',
            icon: AlertCircle,
            color: 'amber',
            bgColor: 'bg-amber-50',
            textColor: 'text-amber-600'
        },
        {
            label: 'Avg Order Value',
            value: `₹${liveMetrics.avgOrderValue.toFixed(2)}`,
            change: '+5.7%',
            trend: 'up',
            icon: TrendingUp,
            color: 'indigo',
            bgColor: 'bg-indigo-50',
            textColor: 'text-indigo-600'
        },
        {
            label: 'Conversion Rate',
            value: `${liveMetrics.conversionRate.toFixed(1)}%`,
            change: '+2.1%',
            trend: 'up',
            icon: BarChart3,
            color: 'rose',
            bgColor: 'bg-rose-50',
            textColor: 'text-rose-600'
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50">
            {/* Real-time Notifications */}
            <RealtimeNotifications 
                notifications={notifications} 
                onDismiss={dismissNotification}
            />

            {/* Header */}
            <div className="bg-white border-b border-slate-200 sticky top-0 z-40">
                <div className="container mx-auto px-6 py-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Command Center</h1>
                            <p className="text-sm text-slate-500 mt-1">Real-time analytics & store management</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <select
                                className="bg-slate-50 border border-slate-200 text-sm font-semibold px-4 py-2 rounded-xl focus:outline-none"
                                value={timeRange}
                                onChange={(e) => setTimeRange(e.target.value)}
                            >
                                <option value="24h">Last 24 Hours</option>
                                <option value="7d">Last 7 Days</option>
                                <option value="30d">Last 30 Days</option>
                                <option value="90d">Last 90 Days</option>
                            </select>
                            <button
                                onClick={() => setShowPromotionModal(true)}
                                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-2 rounded-xl font-bold text-sm hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg"
                            >
                                <Gift size={18} />
                                Create Promotion
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8 space-y-8">
                {/* Quick Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
                    {dashboardStats.map((stat, index) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 hover:shadow-lg transition-all cursor-pointer group"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className={`${stat.bgColor} ${stat.textColor} p-3 rounded-xl group-hover:scale-110 transition-transform`}>
                                    <stat.icon size={20} />
                                </div>
                                <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                                    stat.trend === 'up' ? 'bg-emerald-50 text-emerald-600' :
                                    stat.trend === 'warning' ? 'bg-amber-50 text-amber-600' :
                                    'bg-slate-50 text-slate-600'
                                }`}>
                                    {stat.change}
                                </span>
                            </div>
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                                {stat.label}
                            </p>
                            <h3 className="text-2xl font-black text-slate-900">{stat.value}</h3>
                        </motion.div>
                    ))}
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <SalesChart orders={orders} timeRange={timeRange} />
                    <CategoryBreakdown products={products} />
                </div>

                {/* Activity and Recent Orders */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Live Activity Feed */}
                    <div className="lg:col-span-1">
                        <LiveActivityFeed 
                            orders={orders} 
                            products={products} 
                            users={users}
                        />
                    </div>

                    {/* Recent Orders */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900">Recent Orders</h2>
                                    <p className="text-sm text-slate-500">Latest customer purchases</p>
                                </div>
                                <span className="text-xs font-bold text-slate-500">
                                    {orders.length} total
                                </span>
                            </div>

                            <div className="space-y-3 max-h-[500px] overflow-y-auto custom-scrollbar">
                                {orders && orders.slice(0, 10).map((order, index) => (
                                    <motion.div
                                        key={order._id || order.id || index}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.03 }}
                                        onClick={() => handleOrderClick(order)}
                                        className="flex items-center justify-between p-4 rounded-xl hover:bg-slate-50 transition-all cursor-pointer border border-transparent hover:border-slate-200 group"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center text-blue-600 font-black text-sm">
                                                #{(order._id || order.id).slice(-4)}
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-slate-900 text-sm">
                                                    {order.user?.name || 'Guest Customer'}
                                                </h4>
                                                <p className="text-xs text-slate-500">
                                                    {order.orderItems?.length || 0} items • {new Date(order.createdAt || order.date).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="text-right">
                                                <p className="text-lg font-bold text-slate-900">
                                                    ₹{(order.totalPrice || order.amount || 0).toFixed(2)}
                                                </p>
                                                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                                    order.isDelivered ? 'bg-emerald-50 text-emerald-600' :
                                                    order.isPaid ? 'bg-blue-50 text-blue-600' :
                                                    'bg-amber-50 text-amber-600'
                                                }`}>
                                                    {order.isDelivered ? 'Delivered' : order.isPaid ? 'Paid' : 'Pending'}
                                                </span>
                                            </div>
                                            <Eye size={18} className="text-slate-400 group-hover:text-slate-600" />
                                        </div>
                                    </motion.div>
                                ))}

                                {(!orders || orders.length === 0) && (
                                    <div className="text-center py-12">
                                        <ShoppingBag size={48} className="mx-auto text-slate-200 mb-3" />
                                        <p className="text-sm text-slate-500">No orders yet</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            {selectedOrder && (
                <OrderDetailsModal
                    order={selectedOrder}
                    onClose={() => setSelectedOrder(null)}
                    onStatusUpdate={handleStatusUpdate}
                />
            )}

            {showPromotionModal && (
                <PromotionManager
                    onClose={() => setShowPromotionModal(false)}
                    onSave={(promo) => {
                        console.log('New promotion:', promo);
                        addNotification({
                            type: 'trending',
                            title: 'Promotion Created',
                            message: `Code ${promo.code} is now active`,
                            timestamp: new Date()
                        });
                    }}
                />
            )}

            <style>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #f1f5f9;
                    border-radius: 100px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #cbd5e1;
                    border-radius: 100px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #94a3b8;
                }
            `}</style>
        </div>
    );
};

export default EnhancedAdminDashboard;
