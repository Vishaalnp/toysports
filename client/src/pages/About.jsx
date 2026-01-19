import React from 'react';
import { motion } from 'framer-motion';
import { Rocket, Heart, Globe, Users } from 'lucide-react';

const About = () => {
    return (
        <div className="bg-background min-h-screen pt-32 pb-20">
            <div className="container mx-auto px-6 md:px-12">
                
                {/* Header */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center max-w-3xl mx-auto mb-20"
                >
                    <h1 className="text-5xl md:text-7xl font-black text-slate-800 mb-6 tracking-tight">
                        About <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">ToySports</span>
                    </h1>
                    <p className="text-xl text-slate-500 font-medium leading-relaxed">
                        We are on a mission to bring joy, activity, and imagination to children all around the world.
                    </p>
                </motion.div>

                {/* Story Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-32">
                    <motion.div 
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                    >
                        <img 
                            src="https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?q=80&w=2075&auto=format&fit=crop" 
                            alt="Kids playing" 
                            className="rounded-[2.5rem] shadow-2xl w-full"
                        />
                    </motion.div>
                    <motion.div 
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="space-y-6"
                    >
                        <h2 className="text-3xl font-black text-slate-800">Our Story</h2>
                        <p className="text-slate-600 leading-relaxed">
                            Founded in 2024, ToySports began with a simple idea: play is the most important work of childhood. We wanted to create a destination that combines the magic of imaginative toys with the energy of sports gear.
                        </p>
                        <p className="text-slate-600 leading-relaxed">
                            From our humble beginnings in a small garage to serving families worldwide, our commitment to quality, safety, and fun has never wavered.
                        </p>
                    </motion.div>
                </div>

                {/* Values */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-32">
                    <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-slate-100 text-center">
                        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <Heart size={32} fill="currentColor" />
                        </div>
                        <h3 className="text-xl font-black text-slate-800 mb-3">Passion for Play</h3>
                        <p className="text-slate-500 text-sm">We believe in the power of play to teach, heal, and connect.</p>
                    </div>
                    <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-slate-100 text-center">
                        <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <Globe size={32} />
                        </div>
                        <h3 className="text-xl font-black text-slate-800 mb-3">Global Community</h3>
                        <p className="text-slate-500 text-sm">Connecting families across the globe through shared happiness.</p>
                    </div>
                    <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-slate-100 text-center">
                        <div className="w-16 h-16 bg-yellow-50 text-yellow-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <Users size={32} />
                        </div>
                        <h3 className="text-xl font-black text-slate-800 mb-3">Customer First</h3>
                        <p className="text-slate-500 text-sm">Your happiness is our top priority, always.</p>
                    </div>
                </div>

                {/* Team/Office Image */}
                <div className="relative rounded-[3rem] overflow-hidden h-[400px] mb-20">
                    <img 
                        src="https://images.unsplash.com/photo-1531545514256-b1400bc00f31?q=80&w=1974&auto=format&fit=crop" 
                        alt="Our Team" 
                        className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center">
                        <div className="text-center text-white p-6">
                            <h2 className="text-4xl font-black mb-4">Join the Fun!</h2>
                            <p className="text-lg max-w-xl mx-auto">We are always looking for creative minds to join our growing family.</p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default About;
