import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
    ArrowLeft, ShoppingCart, Heart, Star, ShieldCheck, Truck, 
    Package, Award, RefreshCw, Share2, Zap, Info, Check, X,
    ChevronLeft, ChevronRight, ZoomIn, Clock, Gift, Sparkles,
    Users, TrendingUp, Lock, CreditCard, Facebook, Twitter, Mail
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useShop } from '../context/ShopContext';
import ProductCard from '../components/ui/ProductCard';

const ProductDetails = () => {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [selectedColor, setSelectedColor] = useState(null);
    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState('description');
    const [showShareModal, setShowShareModal] = useState(false);
    const [showZoom, setShowZoom] = useState(false);
    const [reviews, setReviews] = useState([]);
    const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
    const [isSubmittingReview, setIsSubmittingReview] = useState(false);
    const { products, addToCart, toggleWishlist, isInWishlist, currentUser, token } = useShop();

    // Find product in dynamic array
    useEffect(() => {
        const found = products.find(p => String(p.id) === String(id) || String(p._id) === String(id));
        setProduct(found);
        if (found && found.colors) {
            setSelectedColor(found.colors[0]);
        }
    }, [id, products]);
    
    // Memoize fetchReviews to prevent infinite loops
    const fetchReviews = useCallback(async () => {
        if (!product) return;
        
        const productId = product._id || product.id;
        try {
            const res = await fetch(`/api/products/${productId}/reviews`);
            if (res.ok) {
                const data = await res.json();
                setReviews(data);
            }
        } catch (error) {
            console.error('Error fetching reviews:', error);
        }
    }, [product]);
    
    // Fetch reviews when product is loaded
    useEffect(() => {
        if (product) {
            fetchReviews();
        }
    }, [product, fetchReviews]);

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        
        if (!currentUser) {
            alert('Please login to submit a review');
            return;
        }

        if (!newReview.comment.trim()) {
            alert('Please write a comment');
            return;
        }

        const productId = product._id || product.id;
        setIsSubmittingReview(true);
        try {
            const res = await fetch(`/api/products/${productId}/reviews`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newReview)
            });

            if (res.ok) {
                const data = await res.json();
                setReviews([data, ...reviews]);
                setNewReview({ rating: 5, comment: '' });
                alert('Review submitted successfully!');
            } else {
                const error = await res.json();
                alert(error.message || 'Failed to submit review');
            }
        } catch (error) {
            console.error('Error submitting review:', error);
            alert('Error submitting review');
        } finally {
            setIsSubmittingReview(false);
        }
    };

    if (!product) return <div className="min-h-screen pt-32 text-center font-black uppercase tracking-widest text-slate-400">Loading Fun...</div>;

    const isLiked = isInWishlist(product.id);

    // Product images array (main + additional images)
    const productImages = product.images && product.images.length > 0 
        ? product.images 
        : [product.image];

    // Mock product specifications based on category
    const specifications = {
        'Toys': [
            { label: 'Age Range', value: product.ageRange || '3+ years' },
            { label: 'Material', value: product.material || 'High-quality Plastic' },
            { label: 'Dimensions', value: product.dimensions || '15 x 10 x 8 cm' },
            { label: 'Weight', value: product.weight || '250g' },
            { label: 'Safety Standard', value: 'CE Certified' },
            { label: 'Battery Required', value: product.batteryRequired || 'No' }
        ],
        'Sports': [
            { label: 'Sport Type', value: product.sportType || 'Multi-Sport' },
            { label: 'Age Range', value: product.ageRange || '5+ years' },
            { label: 'Material', value: product.material || 'Durable Synthetic' },
            { label: 'Size', value: product.size || 'Standard' },
            { label: 'Weight', value: product.weight || '400g' },
            { label: 'Indoor/Outdoor', value: product.usage || 'Both' }
        ],
        'Cards': [
            { label: 'Card Count', value: product.cardCount || '52 cards' },
            { label: 'Age Range', value: product.ageRange || '6+ years' },
            { label: 'Material', value: 'Premium Card Stock' },
            { label: 'Finish', value: product.finish || 'Glossy' },
            { label: 'Box Type', value: product.boxType || 'Standard Box' },
            { label: 'Language', value: 'English' }
        ],
        'Gift': [
            { label: 'Gift Type', value: product.giftType || 'Assorted' },
            { label: 'Age Range', value: product.ageRange || 'All Ages' },
            { label: 'Occasion', value: product.occasion || 'Birthday' },
            { label: 'Packaging', value: 'Gift Wrapped' },
            { label: 'Personalization', value: product.personalization || 'Available' },
            { label: 'Delivery', value: 'Same Day (Local)' }
        ]
    };

    const currentSpecs = specifications[product.category] || specifications['Toys'];

    // Features list
    const features = product.features || [
        'Premium quality materials',
        'Safe for children',
        'Easy to use',
        'Durable construction',
        'Bright and colorful',
        'Educational value'
    ];

    // Shipping info
    const shippingInfo = [
        { icon: Truck, title: 'Free Shipping', desc: 'On orders over ₹500' },
        { icon: Package, title: 'Safe Packaging', desc: 'Bubble wrapped with care' },
        { icon: RefreshCw, title: 'Easy Returns', desc: '7-day return policy' },
        { icon: Award, title: 'Quality Assured', desc: '100% authentic products' }
    ];

    const handleAddToCart = () => {
        for (let i = 0; i < quantity; i++) {
            addToCart(product);
        }
    };

    const handleShare = (platform) => {
        const url = window.location.href;
        const text = `Check out ${product.name}!`;
        
        switch(platform) {
            case 'facebook':
                window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
                break;
            case 'twitter':
                window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, '_blank');
                break;
            case 'email':
                window.location.href = `mailto:?subject=${text}&body=${url}`;
                break;
            default:
                navigator.clipboard.writeText(url);
                alert('Link copied to clipboard!');
        }
        setShowShareModal(false);
    };

    // Get related products (same category, different id)
    const relatedProducts = products
        .filter(p => p.category === product.category && p.id !== product.id)
        .slice(0, 4);

    // Determine theme colors based on category
    const categoryColor = product.category?.toLowerCase().includes('toy') ? 'text-candy-purple' : product.category?.toLowerCase().includes('sport') ? 'text-candy-red' : 'text-candy-blue';
    const categoryBg = product.category?.toLowerCase().includes('toy') ? 'bg-candy-purple' : product.category?.toLowerCase().includes('sport') ? 'bg-candy-red' : 'bg-candy-blue';
    const categoryBorder = product.category?.toLowerCase().includes('toy') ? 'border-candy-purple' : product.category?.toLowerCase().includes('sport') ? 'border-candy-red' : 'border-candy-blue';

    return (
        <div className="min-h-screen bg-background pt-40 pb-32 selection:bg-candy-yellow selection:text-slate-900">
            <div className="container mx-auto px-6">
                {/* Back Link */}
                <Link to="/" className="inline-flex items-center text-slate-400 hover:text-candy-blue mb-12 transition-all font-black text-xs tracking-[0.2em] group relative z-10 uppercase">
                    <ArrowLeft className={`w-4 h-4 mr-3 group-hover:-translate-x-1 transition-transform`} />
                    Back to Fun
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-20 mb-20 relative">

                    {/* Enhanced Image Gallery */}
                    <div className="space-y-6">
                        {/* Main Image */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white rounded-[2rem] p-12 lg:p-16 flex items-center justify-center relative overflow-hidden shadow-xl border-4 border-slate-50 group/img cursor-pointer"
                            onClick={() => setShowZoom(true)}
                        >
                            <div className="absolute inset-0 bg-grid-pattern opacity-[0.05]"></div>
                            
                            {/* Badges */}
                            <div className="absolute top-6 left-6 z-20 flex flex-col gap-2">
                                {product.isNew && (
                                    <span className="bg-gradient-to-r from-candy-yellow to-amber-400 text-slate-900 px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-wider shadow-lg">
                                        ✨ New Arrival
                                    </span>
                                )}
                                {product.isTrending && (
                                    <span className="bg-gradient-to-r from-rose-500 to-pink-500 text-white px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-wider shadow-lg flex items-center gap-1">
                                        <TrendingUp size={12} /> Trending
                                    </span>
                                )}
                                {product.stock < 10 && product.stock > 0 && (
                                    <span className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-wider shadow-lg animate-pulse">
                                        Only {product.stock} Left!
                                    </span>
                                )}
                            </div>

                            {/* Zoom Icon */}
                            <div className="absolute top-6 right-6 z-20 opacity-0 group-hover/img:opacity-100 transition-opacity">
                                <div className="bg-black/50 backdrop-blur text-white p-3 rounded-full">
                                    <ZoomIn size={20} />
                                </div>
                            </div>

                            <img
                                src={productImages[selectedImage]}
                                alt={product.name}
                                className="w-full max-w-lg object-contain drop-shadow-2xl relative z-10 group-hover/img:scale-110 transition-all duration-700"
                            />

                            {/* Navigation Arrows (if multiple images) */}
                            {productImages.length > 1 && (
                                <>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedImage(prev => prev === 0 ? productImages.length - 1 : prev - 1);
                                        }}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur p-3 rounded-full shadow-lg hover:bg-white transition-all z-20"
                                    >
                                        <ChevronLeft size={24} className="text-slate-800" />
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedImage(prev => prev === productImages.length - 1 ? 0 : prev + 1);
                                        }}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur p-3 rounded-full shadow-lg hover:bg-white transition-all z-20"
                                    >
                                        <ChevronRight size={24} className="text-slate-800" />
                                    </button>
                                </>
                            )}
                        </motion.div>

                        {/* Thumbnail Gallery */}
                        {productImages.length > 1 && (
                            <div className="grid grid-cols-4 gap-4">
                                {productImages.map((img, index) => (
                                    <motion.button
                                        key={index}
                                        onClick={() => setSelectedImage(index)}
                                        className={`bg-white rounded-2xl p-4 border-4 transition-all hover:border-slate-300 ${
                                            selectedImage === index ? 'border-slate-800 shadow-lg' : 'border-slate-100'
                                        }`}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                    >
                                        <img src={img} alt={`${product.name} ${index + 1}`} className="w-full object-contain" />
                                    </motion.button>
                                ))}
                            </div>
                        )}

                        {/* Trust Badges */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-5 rounded-2xl border-2 border-emerald-100 flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-white">
                                    <Check size={20} strokeWidth={3} />
                                </div>
                                <div>
                                    <h4 className="font-black text-slate-800 text-xs uppercase">Verified</h4>
                                    <p className="text-emerald-700 text-[10px] font-bold">Authentic Product</p>
                                </div>
                            </div>
                            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-2xl border-2 border-blue-100 flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white">
                                    <Award size={20} strokeWidth={3} />
                                </div>
                                <div>
                                    <h4 className="font-black text-slate-800 text-xs uppercase">Quality</h4>
                                    <p className="text-blue-700 text-[10px] font-bold">Premium Grade</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Enhanced Product Info */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="py-4 relative z-10 space-y-8"
                    >
                        {/* Header */}
                        <div>
                            <div className="flex items-center gap-3 mb-6">
                                <span className={`bg-white ${categoryColor} border-2 ${categoryBorder} px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-[0.2em] shadow-sm`}>
                                    {product.category}
                                </span>
                                {product.stock > 0 ? (
                                    <span className="bg-emerald-50 text-emerald-700 border-2 border-emerald-200 px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-[0.2em]">
                                        ✓ In Stock
                                    </span>
                                ) : (
                                    <span className="bg-red-50 text-red-700 border-2 border-red-200 px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-[0.2em]">
                                        Out of Stock
                                    </span>
                                )}
                            </div>

                            <h1 className="text-4xl lg:text-6xl font-black text-slate-800 mb-6 leading-tight tracking-tight">{product.name}</h1>

                            <div className="flex items-center gap-6 mb-6">
                                <div className="flex items-center gap-2">
                                    <div className="flex text-candy-yellow">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className={`w-5 h-5 ${i < Math.round(product.rating || 0) ? 'fill-current' : 'text-slate-200 fill-current'}`} />
                                        ))}
                                    </div>
                                    <span className="text-slate-800 font-black text-lg">{(product.rating || 0).toFixed(1)}</span>
                                </div>
                                <span className="text-slate-300">|</span>
                                <span className="text-slate-400 font-bold text-sm tracking-wide flex items-center gap-2">
                                    <Users size={16} />
                                    {reviews.length} Reviews
                                </span>
                                <span className="text-slate-300">|</span>
                                <button
                                    onClick={() => setShowShareModal(true)}
                                    className="text-slate-400 hover:text-candy-blue font-bold text-sm tracking-wide flex items-center gap-2 transition-colors"
                                >
                                    <Share2 size={16} />
                                    Share
                                </button>
                            </div>
                        </div>

                        {/* Price */}
                        <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 rounded-3xl p-8 border-2 border-slate-200">
                            <div className="flex items-end gap-4 mb-2">
                                <div className={`text-5xl font-black ${categoryColor} tracking-tight`}>
                                    ₹{product.price}
                                </div>
                                {product.originalPrice && product.originalPrice > product.price && (
                                    <>
                                        <div className="text-2xl font-bold text-slate-400 line-through pb-1">
                                            ₹{product.originalPrice}
                                        </div>
                                        <div className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-black mb-2">
                                            SAVE {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                                        </div>
                                    </>
                                )}
                            </div>
                            <p className="text-slate-500 text-sm font-bold">Inclusive of all taxes</p>
                        </div>

                        {/* Quantity Selector */}
                        <div className="flex items-center gap-4">
                            <label className="text-sm font-black text-slate-700 uppercase tracking-wider">Quantity:</label>
                            <div className="flex items-center gap-3 bg-white rounded-2xl border-2 border-slate-200 p-2">
                                <button
                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 font-black text-lg transition-colors"
                                >
                                    -
                                </button>
                                <input
                                    type="number"
                                    min="1"
                                    value={quantity}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        // Allow empty input temporarily
                                        if (value === '') {
                                            setQuantity('');
                                            return;
                                        }
                                        const newQty = parseInt(value);
                                        // Display whatever user types (20, 90, etc.)
                                        if (!isNaN(newQty) && newQty >= 1) {
                                            setQuantity(newQty);
                                        }
                                    }}
                                    onBlur={(e) => {
                                        // On blur, ensure minimum value of 1 and cap at stock
                                        const value = parseInt(e.target.value);
                                        if (isNaN(value) || value < 1) {
                                            setQuantity(1);
                                        } else if (value > product.stock) {
                                            setQuantity(product.stock);
                                        }
                                    }}
                                    className="w-16 text-center font-black text-lg bg-transparent border-none outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                />
                                <button
                                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                                    className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 font-black text-lg transition-colors"
                                    disabled={quantity >= product.stock}
                                >
                                    +
                                </button>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4">
                            <button
                                onClick={handleAddToCart}
                                disabled={product.stock === 0}
                                className={`flex-1 ${categoryBg} text-white px-8 py-6 rounded-2xl font-black tracking-widest uppercase hover:scale-105 hover:shadow-2xl transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100`}
                            >
                                <ShoppingCart size={22} strokeWidth={3} />
                                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                            </button>
                            <button
                                onClick={() => toggleWishlist(product)}
                                className={`px-8 py-6 rounded-2xl border-2 font-black tracking-widest uppercase transition-all flex items-center justify-center gap-3 ${
                                    isLiked 
                                        ? 'bg-candy-pink text-white border-candy-pink hover:bg-pink-600' 
                                        : 'bg-white text-slate-500 border-slate-200 hover:border-candy-pink hover:text-candy-pink'
                                }`}
                            >
                                <Heart size={22} className={isLiked ? 'fill-current' : ''} strokeWidth={3} />
                            </button>
                        </div>

                        {/* Quick Info Icons */}
                        <div className="grid grid-cols-2 gap-3">
                            {shippingInfo.map((info, index) => {
                                const Icon = info.icon;
                                const iconColors = [
                                    'bg-blue-500/10 text-blue-600',
                                    'bg-green-500/10 text-green-600',
                                    'bg-orange-500/10 text-orange-600',
                                    'bg-purple-500/10 text-purple-600'
                                ];
                                return (
                                    <div key={index} className="bg-white p-5 rounded-2xl border-2 border-slate-100 hover:border-slate-200 transition-all flex items-center gap-3">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconColors[index]}`}>
                                            <Icon size={22} strokeWidth={2.5} />
                                        </div>
                                        <div>
                                            <h4 className="font-black text-slate-800 text-xs uppercase">{info.title}</h4>
                                            <p className="text-slate-500 text-[10px] font-bold">{info.desc}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Security Badge */}
                        <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 rounded-2xl flex items-center gap-4">
                            <Lock size={24} />
                            <div>
                                <h4 className="font-black text-sm uppercase tracking-wider">Secure Checkout</h4>
                                <p className="text-slate-400 text-xs font-medium flex items-center gap-2 mt-1">
                                    <CreditCard size={14} /> SSL Encrypted | 100% Safe
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Product Details Tabs */}
                <div className="bg-white rounded-[2rem] shadow-xl border-2 border-slate-100 overflow-hidden mb-20">
                    {/* Tab Headers */}
                    <div className="flex border-b-2 border-slate-100 bg-slate-50">
                        <button
                            onClick={() => setActiveTab('description')}
                            className={`flex-1 px-8 py-6 font-black text-sm uppercase tracking-wider transition-all ${
                                activeTab === 'description'
                                    ? `${categoryColor} border-b-4 ${categoryBorder} bg-white`
                                    : 'text-slate-400 hover:text-slate-600'
                            }`}
                        >
                            <Info size={18} className="inline mr-2" />
                            Description
                        </button>
                        <button
                            onClick={() => setActiveTab('specifications')}
                            className={`flex-1 px-8 py-6 font-black text-sm uppercase tracking-wider transition-all ${
                                activeTab === 'specifications'
                                    ? `${categoryColor} border-b-4 ${categoryBorder} bg-white`
                                    : 'text-slate-400 hover:text-slate-600'
                            }`}
                        >
                            <Zap size={18} className="inline mr-2" />
                            Specifications
                        </button>
                        <button
                            onClick={() => setActiveTab('features')}
                            className={`flex-1 px-8 py-6 font-black text-sm uppercase tracking-wider transition-all ${
                                activeTab === 'features'
                                    ? `${categoryColor} border-b-4 ${categoryBorder} bg-white`
                                    : 'text-slate-400 hover:text-slate-600'
                            }`}
                        >
                            <Sparkles size={18} className="inline mr-2" />
                            Features
                        </button>
                    </div>

                    {/* Tab Content */}
                    <div className="p-12">
                        <AnimatePresence mode="wait">
                            {activeTab === 'description' && (
                                <motion.div
                                    key="description"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    className="space-y-6"
                                >
                                    <h3 className="text-2xl font-black text-slate-800 mb-4">About This Product</h3>
                                    <p className="text-slate-600 text-lg leading-relaxed font-medium">
                                        {product.description || 'Discover the joy of play with this amazing product! Designed with quality and fun in mind, this item brings endless entertainment and learning opportunities for children of all ages.'}
                                    </p>
                                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-8 rounded-2xl border-2 border-blue-100 mt-8">
                                        <h4 className="font-black text-slate-800 mb-4 flex items-center gap-2">
                                            <Gift size={20} className="text-blue-600" />
                                            Perfect Gift Choice
                                        </h4>
                                        <p className="text-slate-600 font-medium">
                                            This product makes an excellent gift for birthdays, holidays, or any special occasion. 
                                            Guaranteed to bring smiles and create lasting memories!
                                        </p>
                                    </div>
                                </motion.div>
                            )}

                            {activeTab === 'specifications' && (
                                <motion.div
                                    key="specifications"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                >
                                    <h3 className="text-2xl font-black text-slate-800 mb-6">Technical Specifications</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {currentSpecs.map((spec, index) => (
                                            <div key={index} className="bg-slate-50 p-6 rounded-2xl border border-slate-200 flex justify-between items-center">
                                                <span className="font-black text-slate-600 text-sm uppercase tracking-wide">{spec.label}</span>
                                                <span className={`font-black ${categoryColor} text-sm`}>{spec.value}</span>
                                            </div>
                                        ))}
                                    </div>
                                    
                                    {/* Safety Information */}
                                    <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-8 rounded-2xl border-2 border-amber-200 mt-8">
                                        <h4 className="font-black text-slate-800 mb-4 flex items-center gap-2">
                                            <ShieldCheck size={20} className="text-amber-600" />
                                            Safety Information
                                        </h4>
                                        <ul className="space-y-2 text-slate-600 font-medium">
                                            <li className="flex items-start gap-2">
                                                <Check size={18} className="text-amber-600 shrink-0 mt-0.5" />
                                                Meets international safety standards
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <Check size={18} className="text-amber-600 shrink-0 mt-0.5" />
                                                Non-toxic materials used
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <Check size={18} className="text-amber-600 shrink-0 mt-0.5" />
                                                Choking hazard - Small parts (if applicable)
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <Check size={18} className="text-amber-600 shrink-0 mt-0.5" />
                                                Adult supervision recommended for young children
                                            </li>
                                        </ul>
                                    </div>
                                </motion.div>
                            )}

                            {activeTab === 'features' && (
                                <motion.div
                                    key="features"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                >
                                    <h3 className="text-2xl font-black text-slate-800 mb-6">Key Features & Benefits</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {features.map((feature, index) => (
                                            <motion.div
                                                key={index}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.1 }}
                                                className="flex items-start gap-4 bg-slate-50 p-6 rounded-2xl border border-slate-200 hover:border-slate-300 transition-all"
                                            >
                                                <div className={`w-10 h-10 rounded-xl ${categoryBg} bg-opacity-10 flex items-center justify-center ${categoryColor} shrink-0`}>
                                                    <Check size={20} strokeWidth={3} />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800">{feature}</p>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>

                                    {/* Why Buy This */}
                                    <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-8 rounded-2xl border-2 border-emerald-200 mt-8">
                                        <h4 className="font-black text-slate-800 mb-4 flex items-center gap-2">
                                            <Sparkles size={20} className="text-emerald-600" />
                                            Why Choose This Product?
                                        </h4>
                                        <ul className="space-y-3 text-slate-600 font-medium">
                                            <li className="flex items-start gap-2">
                                                <Star size={18} className="text-emerald-600 shrink-0 mt-0.5 fill-current" />
                                                Top-rated by customers for quality and value
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <Star size={18} className="text-emerald-600 shrink-0 mt-0.5 fill-current" />
                                                Promotes creativity, learning, and development
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <Star size={18} className="text-emerald-600 shrink-0 mt-0.5 fill-current" />
                                                Durable construction for long-lasting fun
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <Star size={18} className="text-emerald-600 shrink-0 mt-0.5 fill-current" />
                                                Easy to clean and maintain
                                            </li>
                                        </ul>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Reviews Section */}
                <div className="bg-white rounded-[3rem] p-12 lg:p-20 border border-slate-100 shadow-xl mb-32 relative overflow-hidden">
                    <div className="flex items-center justify-between mb-12">
                        <div>
                            <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase">Customer Reviews</h2>
                            <p className="text-slate-500 font-bold text-sm mt-2">{reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</p>
                        </div>
                        {product.rating > 0 && (
                            <div className="flex items-center gap-2">
                                <div className="flex text-candy-yellow text-lg">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`w-5 h-5 ${i < Math.round(product.rating) ? 'fill-current' : 'text-slate-200 fill-current'}`} />
                                    ))}
                                </div>
                                <span className="text-2xl font-black text-slate-800">{product.rating.toFixed(1)}</span>
                            </div>
                        )}
                    </div>

                    {/* Add Review Form - Only for logged in users */}
                    {currentUser ? (
                        <form onSubmit={handleSubmitReview} className="bg-slate-50 rounded-2xl p-8 mb-12 border border-slate-100">
                            <h3 className="text-lg font-black text-slate-800 mb-6 uppercase tracking-tight">Write a Review</h3>
                            
                            <div className="mb-6">
                                <label className="block text-sm font-black text-slate-600 mb-3 uppercase tracking-wide">Rating</label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setNewReview({ ...newReview, rating: star })}
                                            className="focus:outline-none"
                                        >
                                            <Star 
                                                className={`w-8 h-8 transition-colors ${
                                                    star <= newReview.rating 
                                                        ? 'text-candy-yellow fill-current' 
                                                        : 'text-slate-300'
                                                }`}
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="mb-6">
                                <label className="block text-sm font-black text-slate-600 mb-3 uppercase tracking-wide">Your Review</label>
                                <textarea
                                    value={newReview.comment}
                                    onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                                    className="w-full px-6 py-4 rounded-xl bg-white border border-slate-200 focus:border-spectra-cyan focus:ring-2 focus:ring-spectra-cyan/10 outline-none transition-all font-medium text-slate-700 resize-none"
                                    rows="4"
                                    placeholder="Share your experience with this product..."
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmittingReview}
                                className="bg-primary text-white px-8 py-4 rounded-xl font-black text-sm tracking-widest uppercase hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                            >
                                {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                            </button>
                        </form>
                    ) : (
                        <div className="bg-slate-50 rounded-2xl p-8 mb-12 border border-slate-100 text-center">
                            <p className="text-slate-600 font-bold">
                                <Link to="/login" className="text-spectra-cyan hover:underline font-black">Login</Link> to write a review
                            </p>
                        </div>
                    )}

                    {/* Reviews List */}
                    <div className="space-y-8">
                        {reviews.length > 0 ? (
                            reviews.map((review) => (
                                <div key={review._id} className="border-b border-slate-100 pb-8 last:border-0 last:pb-0">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center font-black ${categoryColor} text-sm`}>
                                                {review.user?.profileImage ? (
                                                    <img src={review.user.profileImage} alt={review.userName} className="w-full h-full object-cover rounded-xl" />
                                                ) : (
                                                    review.userName?.charAt(0).toUpperCase()
                                                )}
                                            </div>
                                            <div>
                                                <h4 className="font-black text-slate-800 uppercase tracking-tight">{review.userName}</h4>
                                                <div className="flex text-candy-yellow text-sm mt-1 gap-0.5">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? 'fill-current' : 'text-slate-200 fill-current'}`} />
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                        <span className="text-xs font-black tracking-widest text-slate-400 uppercase">
                                            {new Date(review.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <p className="text-slate-600 font-medium leading-relaxed">{review.comment}</p>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-12">
                                <p className="text-slate-400 font-bold uppercase tracking-wide">No reviews yet. Be the first to review!</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Related Products */}
                {relatedProducts.length > 0 && (
                    <div className="mb-8">
                        <div className="flex items-center justify-between mb-12">
                            <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase">More Fun Stuff</h2>
                            <Link to={`/category/${product.category.toLowerCase()}`} className={`${categoryColor} font-black tracking-[0.2em] text-[10px] uppercase hover:text-slate-800 transition-colors`}>View Collection</Link>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12">
                            {relatedProducts.map((p, index) => {
                                const uniqueKey = p._id || p.id || `related-${index}`;
                                return (
                                    <motion.div
                                        key={uniqueKey}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: index * 0.1 }}
                                    >
                                        <ProductCard product={p} />
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* Share Modal */}
            <AnimatePresence>
                {showShareModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 bg-slate-900/50 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-2xl font-black text-slate-800">Share Product</h3>
                                <button
                                    onClick={() => setShowShareModal(false)}
                                    className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>
                            
                            <p className="text-slate-600 font-medium mb-6">Share this amazing product with friends and family!</p>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    onClick={() => handleShare('facebook')}
                                    className="flex items-center justify-center gap-3 bg-blue-600 text-white px-6 py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all"
                                >
                                    <Facebook size={20} />
                                    Facebook
                                </button>
                                <button
                                    onClick={() => handleShare('twitter')}
                                    className="flex items-center justify-center gap-3 bg-sky-500 text-white px-6 py-4 rounded-2xl font-bold hover:bg-sky-600 transition-all"
                                >
                                    <Twitter size={20} />
                                    Twitter
                                </button>
                                <button
                                    onClick={() => handleShare('email')}
                                    className="flex items-center justify-center gap-3 bg-slate-700 text-white px-6 py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all"
                                >
                                    <Mail size={20} />
                                    Email
                                </button>
                                <button
                                    onClick={() => handleShare('copy')}
                                    className={`flex items-center justify-center gap-3 ${categoryBg} text-white px-6 py-4 rounded-2xl font-bold hover:opacity-90 transition-all`}
                                >
                                    <Share2 size={20} />
                                    Copy Link
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Image Zoom Modal */}
            <AnimatePresence>
                {showZoom && (
                    <div 
                        className="fixed inset-0 z-[100] flex items-center justify-center px-4 bg-slate-900/90 backdrop-blur-sm cursor-zoom-out"
                        onClick={() => setShowZoom(false)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className="relative max-w-4xl w-full"
                        >
                            <button
                                onClick={() => setShowZoom(false)}
                                className="absolute -top-12 right-0 text-white hover:text-slate-300 transition-colors"
                            >
                                <X size={32} />
                            </button>
                            <img
                                src={productImages[selectedImage]}
                                alt={product.name}
                                className="w-full h-auto object-contain drop-shadow-2xl"
                            />
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ProductDetails;
