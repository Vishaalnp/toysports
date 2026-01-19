import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, AlertCircle } from 'lucide-react';

const Toast = ({ notification, onClose }) => {
    const getIcon = () => {
        switch (notification?.type) {
            case 'error':
                return <X size={14} className="text-white" />;
            case 'warning':
                return <AlertCircle size={14} className="text-white" />;
            default:
                return <Check size={14} className="text-white" />;
        }
    };

    const getColor = () => {
        switch (notification?.type) {
            case 'error':
                return 'bg-red-500';
            case 'warning':
                return 'bg-yellow-500';
            default:
                return 'bg-green-500';
        }
    };

    return (
        <AnimatePresence>
            {notification && (
                <motion.div
                    initial={{ opacity: 0, y: 50, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20, scale: 0.8 }}
                    className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-[100] flex items-center space-x-3 bg-white/90 backdrop-blur-md text-gray-800 px-6 py-3 rounded-full shadow-2xl border border-white/20"
                >
                    <div className={`${getColor()} rounded-full p-1`}>
                        {getIcon()}
                    </div>
                    <span className="font-medium text-sm">{notification.message}</span>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default Toast;
