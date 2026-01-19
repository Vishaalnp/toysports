import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Heart, Star, ShieldCheck, Truck } from 'lucide-react';
import { motion } from 'framer-motion';
import { useShop } from '../context/ShopContext';
import ProductCard from '../components/ui/ProductCard';

const ProductDetails = () => {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [selectedColor, setSelectedColor] = useState(null);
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
        window.scrollTo(0, 0);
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

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-32 mb-32 relative">

                    {/* Image Gallery */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-[3rem] p-16 lg:p-24 flex items-center justify-center relative overflow-hidden h-fit shadow-xl border-4 border-slate-50 group/img"
                    >
                        <div className="absolute inset-0 bg-grid-pattern opacity-[0.1]"></div>

                        <img
                            src={product.image}
                            alt={product.name}
                            className="w-full max-w-lg object-contain drop-shadow-xl relative z-10 group-hover/img:scale-110 group-hover/img:rotate-3 transition-all duration-700"
                        />
                    </motion.div>

                    {/* Product Info */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="py-4 relative z-10"
                    >
                        <div className="flex items-center gap-4 mb-8">
                            <span className={`bg-white ${categoryColor} border-2 ${categoryBorder} px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-sm`}>
                                {product.category}
                            </span>
                            {product.isNew && (
                                <span className="bg-candy-yellow text-slate-900 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-sm">
                                    New!
                                </span>
                            )}
                        </div>

                        <h1 className="text-5xl lg:text-7xl font-black text-slate-800 mb-8 leading-tight tracking-tight">{product.name}</h1>

                        <div className="flex items-center gap-6 mb-8">
                            <div className="flex items-center text-candy-yellow">
                                <Star className="fill-current w-6 h-6" />
                                <span className="ml-2 text-slate-800 font-black text-xl">{product.rating}</span>
                            </div>
                            <span className="text-slate-300">|</span>
                            <span className="text-slate-400 font-bold text-sm tracking-wide uppercase">{product.reviews} Happy Kids</span>
                        </div>

                        <div className={`text-5xl font-black ${categoryColor} mb-10 tracking-tight`}>
                            ₹{product.price}
                        </div>

                        <p className="text-slate-500 text-lg leading-relaxed mb-10 font-bold max-w-xl">
                            {product.description}
                        </p>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row gap-4 mb-12">
                            <button
                                onClick={() => addToCart(product)}
                                className={`flex-1 ${categoryBg} text-white px-8 py-5 rounded-full font-black tracking-widest uppercase hover:scale-105 hover:shadow-xl transition-all flex items-center justify-center gap-3`}
                            >
                                <ShoppingCart size={20} strokeWidth={3} />
                                Add to Cart
                            </button>
                            <button
                                onClick={() => toggleWishlist(product)}
                                className={`px-8 py-5 rounded-full border-2 border-slate-200 font-black tracking-widest uppercase hover:border-candy-pink hover:text-candy-pink transition-all flex items-center justify-center gap-3 ${isLiked ? 'bg-candy-pink text-white border-candy-pink' : 'bg-white text-slate-500'}`}
                            >
                                <Heart size={20} className={isLiked ? 'fill-current' : ''} strokeWidth={3} />
                            </button>
                        </div>

                        {/* Features */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white p-6 rounded-3xl border border-slate-100 flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-candy-green/10 flex items-center justify-center text-candy-green">
                                    <Truck size={24} />
                                </div>
                                <div>
                                    <h4 className="font-black text-slate-800 text-xs uppercase mb-1">Fast Shipping</h4>
                                    <p className="text-slate-400 text-[10px] font-bold">Zoom to your door!</p>
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-3xl border border-slate-100 flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-candy-blue/10 flex items-center justify-center text-candy-blue">
                                    <ShieldCheck size={24} />
                                </div>
                                <div>
                                    <h4 className="font-black text-slate-800 text-xs uppercase mb-1">Safe & Secure</h4>
                                    <p className="text-slate-400 text-[10px] font-bold">Worry-free fun!</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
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
        </div>
    );
};

export default ProductDetails;
