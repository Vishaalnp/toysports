import React, { useState } from 'react';
import { ShoppingCart, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useShop } from '../../context/ShopContext';

const ProductCard = ({ product }) => {
    const { addToCart, toggleWishlist, isInWishlist } = useShop();
    const isLiked = isInWishlist(product.id || product._id);
    const [imageError, setImageError] = useState(false);

    const handleAddToCart = (e) => {
        e.preventDefault();
        addToCart(product);
    };

    const handleToggleWishlist = (e) => {
        e.preventDefault();
        toggleWishlist(product);
    };

    const handleImageError = () => {
        setImageError(true);
    };

    const productId = product.id || product._id;
    const fallbackImage = 'https://placehold.co/400x400/e2e8f0/94a3b8?text=Product';

    return (
        <Link to={`/product/${productId}`} className="block h-full group">
            <div className="relative h-full bg-white border-2 border-slate-100 rounded-[2rem] overflow-hidden hover:border-candy-blue transition-all duration-500 hover:shadow-xl hover:-translate-y-2 flex flex-col">
                
                {/* Image Container */}
                <div className="relative h-64 bg-slate-50 p-8 flex items-center justify-center overflow-hidden group-hover:bg-candy-blue/5 transition-colors">
                    
                    <img
                        src={imageError ? fallbackImage : (product.image || fallbackImage)}
                        alt={product.name}
                        onError={handleImageError}
                        className="relative z-0 w-full h-full object-contain group-hover:scale-110 transition-transform duration-700 ease-out drop-shadow-lg"
                        loading="lazy"
                    />
                    
                    {product.isNew && (
                        <span className="absolute top-4 left-4 z-20 bg-candy-yellow text-slate-900 text-[10px] font-black px-3 py-1 rounded-full tracking-widest uppercase shadow-sm">
                            New!
                        </span>
                    )}

                    <button
                        onClick={handleToggleWishlist}
                        className={`absolute top-4 right-4 z-20 p-2 rounded-full backdrop-blur-md border-2 transition-all duration-300 ${
                            isLiked 
                            ? 'bg-candy-pink text-white border-candy-pink shadow-md' 
                            : 'bg-white/80 border-slate-100 text-slate-400 hover:text-candy-pink hover:border-candy-pink hover:bg-white'
                        }`}
                    >
                        <Heart size={18} className={isLiked ? 'fill-current' : ''} strokeWidth={2.5} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 flex-grow flex flex-col justify-between relative z-10 bg-white">
                    <div>
                        <div className="text-[10px] text-candy-blue font-black tracking-[0.2em] uppercase mb-2">
                            {product.category}
                        </div>
                        <h3 className="text-lg font-black text-slate-800 mb-1 truncate group-hover:text-candy-blue transition-colors">
                            {product.name}
                        </h3>
                    </div>
                    
                    <div className="flex items-center justify-between mt-6">
                        <div className="flex flex-col">
                            <span className="text-xl font-black text-slate-800 tracking-tight">₹{product.price}</span>
                        </div>
                        
                        <button
                            onClick={handleAddToCart}
                            className="w-10 h-10 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center hover:bg-candy-green hover:text-white transition-all shadow-sm hover:shadow-candy-green/30"
                        >
                            <ShoppingCart size={18} strokeWidth={3} />
                        </button>
                    </div>
                </div>
            </div>
        </Link>
    );
};

export default ProductCard;
