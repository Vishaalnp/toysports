import React, { useState } from 'react';
import { ShoppingCart, Heart, Package } from 'lucide-react';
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
    
    // Stock status logic
    const stock = product.stock || 0;
    const getStockStatus = () => {
        if (stock === 0) return { text: 'Out of Stock', color: 'red', bgColor: 'bg-red-100', textColor: 'text-red-700', borderColor: 'border-red-300' };
        if (stock <= 5) return { text: `Only ${stock} left!`, color: 'orange', bgColor: 'bg-orange-100', textColor: 'text-orange-700', borderColor: 'border-orange-300' };
        if (stock <= 10) return { text: `${stock} in stock`, color: 'yellow', bgColor: 'bg-yellow-100', textColor: 'text-yellow-700', borderColor: 'border-yellow-300' };
        return { text: `${stock} in stock`, color: 'green', bgColor: 'bg-green-100', textColor: 'text-green-700', borderColor: 'border-green-300' };
    };
    
    const stockStatus = getStockStatus();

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
                    
                    {/* Stock Badge */}
                    <div className={`absolute bottom-4 left-4 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full backdrop-blur-md border-2 ${stockStatus.bgColor} ${stockStatus.borderColor} shadow-sm`}>
                        <Package size={12} className={stockStatus.textColor} strokeWidth={2.5} />
                        <span className={`text-[10px] font-black tracking-wide ${stockStatus.textColor}`}>
                            {stockStatus.text}
                        </span>
                    </div>

                    <button
                        onClick={handleToggleWishlist}
                        className={`absolute top-4 right-4 z-20 p-2 rounded-full backdrop-blur-md border-2 transition-all duration-300 ${
                            isLiked 
                            ? 'bg-red-500 text-white border-red-500' 
                            
                            : 'text-slate-400 hover:text-red-500 hover:border-red-500'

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
                            {stock <= 10 && stock > 0 && (
                                <span className={`text-[10px] font-bold mt-1 ${stockStatus.textColor}`}>
                                    {stock <= 5 ? 'Hurry! Low Stock' : 'Limited Stock'}
                                </span>
                            )}
                        </div>
                        
                        <button
                            onClick={handleAddToCart}
                            disabled={stock === 0}
                            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-sm ${
                                stock === 0 
                                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                                    : 'bg-slate-100 text-slate-700 hover:bg-candy-green hover:text-white hover:shadow-candy-green/30'
                            }`}
                            title={stock === 0 ? 'Out of stock' : 'Add to cart'}
                        >
                            <ShoppingCart size={18} strokeWidth={3} />
                        </button>
                    </div>
                    
                    {/* Stock Progress Bar */}
                    <div className="mt-4 w-full">
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                                className={`h-full transition-all duration-500 ${
                                    stock === 0 ? 'bg-red-500' :
                                    stock <= 5 ? 'bg-orange-500' :
                                    stock <= 10 ? 'bg-yellow-500' :
                                    'bg-green-500'
                                }`}
                                style={{ width: `${Math.min((stock / 50) * 100, 100)}%` }}
                            ></div>
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    );
};

export default ProductCard;
