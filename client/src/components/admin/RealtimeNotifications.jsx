import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Package, ShoppingCart, AlertTriangle, TrendingUp, X } from 'lucide-react';

const RealtimeNotifications = ({ notifications = [], onDismiss }) => {
    const [visible, setVisible] = useState([]);

    useEffect(() => {
        setVisible(notifications.slice(0, 3)); // Show max 3 at a time
    }, [notifications]);

    const getIcon = (type) => {
        switch (type) {
            case 'order': return <ShoppingCart size={18} />;
            case 'stock': return <Package size={18} />;
            case 'alert': return <AlertTriangle size={18} />;
            case 'trending': return <TrendingUp size={18} />;
            default: return <Bell size={18} />;
        }
    };

    const getColor = (type) => {
        switch (type) {
            case 'order': return 'bg-blue-500';
            case 'stock': return 'bg-amber-500';
            case 'alert': return 'bg-red-500';
            case 'trending': return 'bg-emerald-500';
            default: return 'bg-slate-500';
        }
    };

    return (
        <div className="fixed top-24 right-6 z-50 space-y-3 max-w-sm">
            <AnimatePresence>
                {visible.map((notification) => (
                    <motion.div
                        key={notification.id}
                        initial={{ opacity: 0, x: 300, scale: 0.8 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 300, scale: 0.8 }}
                        className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 flex items-start gap-3 hover:shadow-xl transition-shadow"
                    >
                        <div className={`${getColor(notification.type)} text-white p-2 rounded-xl shrink-0`}>
                            {getIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-slate-900 text-sm">{notification.title}</h4>
                            <p className="text-xs text-slate-500 mt-1">{notification.message}</p>
                            <span className="text-[10px] text-slate-400 mt-2 block">
                                {new Date(notification.timestamp).toLocaleTimeString()}
                            </span>
                        </div>
                        <button
                            onClick={() => onDismiss(notification.id)}
                            className="text-slate-400 hover:text-slate-600 transition-colors shrink-0"
                        >
                            <X size={16} />
                        </button>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};

export default RealtimeNotifications;
