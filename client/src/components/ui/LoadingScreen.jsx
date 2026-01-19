import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ThreeDLoader from './ThreeDLoader';

const LoadingScreen = ({ onComplete }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    useEffect(() => {
        // Start expansion after 2 seconds
        const timer1 = setTimeout(() => {
            setIsExpanded(true);
        }, 2000);

        // Complete loading after expansion finishes
        const timer2 = setTimeout(() => {
            onComplete();
        }, 3500); // 2s bounce + ~1.5s expansion/fade

        return () => {
            clearTimeout(timer1);
            clearTimeout(timer2);
        };
    }, [onComplete]);

    return (
        <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-white"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
        >
            <motion.div
                className="relative w-full h-full flex items-center justify-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
            >
                <div className="w-full max-w-4xl h-[500px]">
                    <ThreeDLoader />
                </div>

                {/* Loading Text Overlay */}
                <motion.div
                    className="absolute bottom-10 left-1/2 transform -translate-x-1/2 text-2xl font-bold text-primary tracking-widest"
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                >
                    LOADING FUN...
                </motion.div>
            </motion.div>
        </motion.div>
    );
};

export default LoadingScreen;
