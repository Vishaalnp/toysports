import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Package, TrendingUp, AlertCircle, UserPlus, Star, RefreshCw } from 'lucide-react';

const LiveActivityFeed = ({ orders = [], products = [], users = [] }) => {
    const [activities, setActivities] = useState([]);

    useEffect(() => {
        const generateActivities = () => {
            const acts = [];

            // Recent orders
            if (orders && orders.length > 0) {
                orders.slice(0, 5).forEach(order => {
                    acts.push({
                        id: `order-${order._id || order.id}`,
                        type: 'order',
                        title: 'New Order Received',
                        description: `${order.user?.name || 'Guest'} placed an order`,
                        amount: `₹${order.totalPrice?.toFixed(2) || order.amount}`,
                        time: order.createdAt || order.date,
                        icon: ShoppingCart,
                        color: 'blue'
                    });
                });
            }

            // Low stock alerts
            if (products && products.length > 0) {
                products.filter(p => p.stock > 0 && p.stock <= (p.minStock || 10)).slice(0, 3).forEach(product => {
                    acts.push({
                        id: `stock-${product._id || product.id}`,
                        type: 'stock',
                        title: 'Low Stock Alert',
                        description: `${product.name} running low`,
                        amount: `${product.stock} left`,
                        time: new Date(),
                        icon: AlertCircle,
                        color: 'amber'
                    });
                });
            }

            // Trending products
            if (products && products.length > 0) {
                products.filter(p => p.isTrending).slice(0, 2).forEach(product => {
                    acts.push({
                        id: `trending-${product._id || product.id}`,
                        type: 'trending',
                        title: 'Trending Product',
                        description: `${product.name} is trending`,
                        amount: `₹${product.price}`,
                        time: new Date(),
                        icon: TrendingUp,
                        color: 'emerald'
                    });
                });
            }

            // Sort by time
            acts.sort((a, b) => new Date(b.time) - new Date(a.time));
            setActivities(acts.slice(0, 10));
        };

        generateActivities();
    }, [orders, products, users]);

    const getTimeAgo = (date) => {
        const seconds = Math.floor((new Date() - new Date(date)) / 1000);
        if (seconds < 60) return 'Just now';
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        return `${Math.floor(hours / 24)}d ago`;
    };

    return (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 h-full">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">Live Activity</h2>
                    <p className="text-sm text-slate-500">Real-time updates</p>
                </div>
                <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-all">
                    <RefreshCw size={18} />
                </button>
            </div>

            <div className="space-y-4 max-h-[500px] overflow-y-auto custom-scrollbar">
                {activities.map((activity, index) => {
                    const Icon = activity.icon;
                    const colorClasses = {
                        blue: 'bg-blue-50 text-blue-600',
                        amber: 'bg-amber-50 text-amber-600',
                        emerald: 'bg-emerald-50 text-emerald-600',
                        rose: 'bg-rose-50 text-rose-600'
                    };

                    return (
                        <motion.div
                            key={activity.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="flex items-start gap-4 p-4 rounded-xl hover:bg-slate-50 transition-all cursor-pointer border border-transparent hover:border-slate-200"
                        >
                            <div className={`p-2.5 rounded-xl ${colorClasses[activity.color]} shrink-0`}>
                                <Icon size={18} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="font-bold text-slate-900 text-sm">{activity.title}</h4>
                                <p className="text-xs text-slate-500 mt-0.5 truncate">{activity.description}</p>
                                <span className="text-[10px] text-slate-400 mt-1 block">{getTimeAgo(activity.time)}</span>
                            </div>
                            <div className="text-right shrink-0">
                                <p className="text-sm font-bold text-slate-900">{activity.amount}</p>
                            </div>
                        </motion.div>
                    );
                })}

                {activities.length === 0 && (
                    <div className="text-center py-12">
                        <Package size={48} className="mx-auto text-slate-200 mb-3" />
                        <p className="text-sm text-slate-500">No recent activity</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LiveActivityFeed;
