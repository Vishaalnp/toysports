import React from 'react';
import { motion } from 'framer-motion';

const AnimatedBackground = () => {
    return (
        <div className="fixed inset-0 -z-50 overflow-hidden bg-background">
            {/* Dynamic Mesh Overlays */}
            <div className="absolute inset-0 bg-white/60 backdrop-blur-[80px]"></div>

            {/* Saturated Gradient Orbs - Playful colors */}
            <motion.div
                animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.3, 0.5, 0.3],
                    x: [0, 50, 0],
                    y: [0, -50, 0],
                }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-candy-blue/20 rounded-full blur-[100px] will-change-transform"
            />
            <motion.div
                animate={{
                    scale: [1, 1.1, 1],
                    opacity: [0.3, 0.5, 0.3],
                    x: [0, -40, 0],
                    y: [0, 40, 0],
                }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear", delay: 2 }}
                className="absolute bottom-[-10%] right-[-10%] w-[70vw] h-[70vw] bg-candy-pink/20 rounded-full blur-[120px] will-change-transform"
            />
             <motion.div
                animate={{
                    scale: [1, 1.3, 1],
                    opacity: [0.2, 0.4, 0.2],
                    x: [0, 30, 0],
                    y: [0, 30, 0],
                }}
                transition={{ duration: 22, repeat: Infinity, ease: "linear", delay: 5 }}
                className="absolute top-[40%] left-[30%] w-[40vw] h-[40vw] bg-candy-yellow/20 rounded-full blur-[100px] will-change-transform"
            />

            {/* Grid Pattern Overlay */}
            <div className="absolute inset-0 bg-grid-pattern opacity-[0.4] pointer-events-none"></div>

            {/* Floating Candy Particles */}
            <div className="absolute inset-0 pointer-events-none">
                {[...Array(12)].map((_, i) => {
                    const colors = ['bg-candy-blue', 'bg-candy-purple', 'bg-candy-pink', 'bg-candy-yellow', 'bg-candy-red'];
                    const color = colors[i % colors.length];
                    return (
                        <motion.div
                            key={i}
                            className={`absolute ${color} rounded-full opacity-60`}
                            style={{
                                width: Math.random() * 15 + 5,
                                height: Math.random() * 15 + 5,
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 100}%`,
                            }}
                            animate={{
                                y: [0, -100, 0],
                                x: [0, Math.random() * 50 - 25, 0],
                                opacity: [0.6, 0.2, 0.6],
                                scale: [1, 0.8, 1]
                            }}
                            transition={{
                                duration: Math.random() * 10 + 10,
                                repeat: Infinity,
                                ease: "easeInOut",
                                delay: Math.random() * 5
                            }}
                        />
                    );
                })}
            </div>
        </div>
    );
};

export default AnimatedBackground;
