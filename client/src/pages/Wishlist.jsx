import React from 'react';
import { motion } from 'framer-motion';
import { useShop } from '../context/ShopContext';
import ProductCard from '../components/ui/ProductCard';
import { Heart } from 'lucide-react';

const Wishlist = () => {
    const { wishlist } = useShop();

    return (
        <div className="container mx-auto px-4 py-8 pt-32 min-h-screen">
            <h1 className="text-4xl font-bold font-display text-gray-800 mb-8 flex items-center">
                <Heart className="mr-3 text-red-500 fill-current" size={36} />
                My Wishlist
            </h1>

            {wishlist.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 bg-white/50 backdrop-blur-sm rounded-3xl border border-white/20 shadow-xl text-center">
                    <Heart size={64} className="text-gray-300 mb-4" />
                    <h2 className="text-2xl font-bold text-gray-700 mb-2">Your wishlist is empty</h2>
                    <p className="text-gray-500">Start exploring our toys and sports gear to find your favorites!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {wishlist.map((product) => (
                        <motion.div
                            key={product.id || product._id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            layout
                        >
                            <ProductCard product={product} />
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Wishlist;
