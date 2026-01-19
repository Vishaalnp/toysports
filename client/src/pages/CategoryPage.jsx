import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from '../components/ui/ProductCard';
import { ArrowLeft, Filter, SlidersHorizontal, X, Check } from 'lucide-react';
import { useShop } from '../context/ShopContext';

const CategoryPage = () => {
    const { products } = useShop();
    const { type } = useParams();
    const categoryName = type.charAt(0).toUpperCase() + type.slice(1);
    const [sortOption, setSortOption] = useState('recommended');
    const [isSortOpen, setIsSortOpen] = useState(false);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    
    // Filter States
    const [activeFilters, setActiveFilters] = useState({
        age: [],
        subCategory: [],
        playType: [],
        cardType: [],
        giftType: []
    });

    // Reset filters when category changes
    useEffect(() => {
        window.scrollTo(0, 0);
        setSortOption('recommended');
        setActiveFilters({ age: [], subCategory: [], playType: [], cardType: [], giftType: [] });
        setIsFilterOpen(false);
    }, [type]);

    // Available Filters based on Category
    const availableFilters = useMemo(() => {
        if (type === 'toys') {
            return {
                playType: ['Indoor Games', 'Outdoor Games'],
                age: ['0-2', '3-5', '6-8', '9+'],
                subCategory: ['Soft Toys', 'Hard Toys']
            };
        } else if (type === 'sports') {
            return {
                subCategory: ['Indoor Games', 'Outdoor Games']
            };
        } else if (type === 'cards') {
            return {
                cardType: ['UNO', 'Rummy', 'Poker', 'Standard', 'Party']
            };
        } else if (type === 'gifts') {
            return {
                giftType: ['Decoration', 'Kids', 'Birthday', 'Gift']
            };
        }
        return {};
    }, [type]);

    const toggleFilter = (filterType, value) => {
        setActiveFilters(prev => {
            const current = prev[filterType];
            const updated = current.includes(value)
                ? current.filter(item => item !== value)
                : [...current, value];
            return { ...prev, [filterType]: updated };
        });
    };

    // Get products and filter/sort them
    const categoryProducts = useMemo(() => {
        let list = products;
        
        // 1. Filter by Category Route
        if (type.toLowerCase() !== 'all') {
            list = products.filter(p => p.category.toLowerCase() === type.toLowerCase());
        }

        // 2. Apply Active Filters
        if (activeFilters.age.length > 0) {
            list = list.filter(p => activeFilters.age.includes(p.age));
        }
        if (activeFilters.subCategory.length > 0) {
            list = list.filter(p => activeFilters.subCategory.includes(p.subCategory));
        }
        if (activeFilters.playType.length > 0) {
            list = list.filter(p => activeFilters.playType.includes(p.playType));
        }
        if (activeFilters.cardType.length > 0) {
            list = list.filter(p => activeFilters.cardType.includes(p.cardType));
        }
        if (activeFilters.giftType.length > 0) {
            list = list.filter(p => activeFilters.giftType.includes(p.giftType));
        }
        
        // 3. Sort
        if (sortOption === 'low-high') {
            return [...list].sort((a, b) => a.price - b.price);
        } else if (sortOption === 'high-low') {
            return [...list].sort((a, b) => b.price - a.price);
        }
        return list;
    }, [products, type, sortOption, activeFilters]);

    // Determine core color based on category
    const categoryColor = type === 'toys' ? 'text-candy-purple' : type === 'sports' ? 'text-candy-red' : type === 'cards' ? 'text-candy-yellow' : type === 'gifts' ? 'text-candy-pink' : 'text-candy-blue';
    const categoryBg = type === 'toys' ? 'bg-candy-purple' : type === 'sports' ? 'bg-candy-red' : type === 'cards' ? 'bg-candy-yellow' : type === 'gifts' ? 'bg-candy-pink' : 'bg-candy-blue';
    
    // Background images
    const bgImage = type === 'toys' 
        ? 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&q=80' 
        : type === 'sports' 
            ? 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&q=80'
            : type === 'cards'
                ? 'https://images.unsplash.com/photo-1605218427368-35b0f996d2e6?q=80&w=2000&auto=format&fit=crop'
                : type === 'gifts'
                    ? 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?q=80&w=2070&auto=format&fit=crop'
                    : 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?q=80&w=2075&auto=format&fit=crop';

    return (
        <div className="bg-background min-h-screen selection:bg-candy-yellow selection:text-slate-900" onClick={() => setIsSortOpen(false)}>
            
            {/* Hero Header */}
            <div className="relative h-[40vh] lg:h-[50vh] w-full overflow-hidden mb-12 lg:mb-20">
                <div className="absolute inset-0">
                    <img src={bgImage} alt={categoryName} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px]"></div>
                </div>
                
                <div className="container mx-auto px-6 h-full flex flex-col justify-center relative z-10 pt-20">
                    <Link to="/" className="inline-flex items-center text-white/80 hover:text-white mb-6 transition-all font-black text-xs tracking-[0.2em] group uppercase w-fit">
                        <ArrowLeft className={`w-4 h-4 mr-3 group-hover:-translate-x-2 transition-transform`} />
                        Back to Fun
                    </Link>
                    
                    <div className="flex items-center gap-4 mb-4">
                        <span className={`w-12 h-[4px] bg-white rounded-full`}></span>
                        <span className={`text-white font-black tracking-[0.2em] text-[10px] uppercase`}>{categoryName} Collection</span>
                    </div>
                    <h1 className="text-5xl lg:text-8xl font-black text-white mb-6 tracking-tight uppercase">{categoryName}</h1>
                </div>
            </div>

            <div className="container mx-auto px-6 pb-32">
                <div className="flex flex-col lg:flex-row gap-12">
                    
                    {/* Sidebar Filters - Desktop */}
                    <div className={`lg:w-64 flex-shrink-0 ${isFilterOpen ? 'block' : 'hidden'}`}>
                        <div className="sticky top-24 space-y-8">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-black text-xl uppercase tracking-tighter">Filters</h3>
                                <button onClick={() => setIsFilterOpen(false)} className="p-2 hover:bg-slate-100 rounded-full">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Play Type Filter (Indoor/Outdoor) */}
                            {availableFilters.playType && (
                                <div>
                                    <h3 className="font-black text-xs uppercase tracking-[0.2em] text-slate-400 mb-4">Type</h3>
                                    <div className="space-y-2">
                                        {availableFilters.playType.map(pt => (
                                            <label key={pt} className="flex items-center gap-3 cursor-pointer group">
                                                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${activeFilters.playType.includes(pt) ? `${categoryBg} border-transparent` : 'border-slate-200 group-hover:border-slate-300'}`}>
                                                    {activeFilters.playType.includes(pt) && <Check className="w-3 h-3 text-white" />}
                                                </div>
                                                <input 
                                                    type="checkbox" 
                                                    className="hidden" 
                                                    checked={activeFilters.playType.includes(pt)}
                                                    onChange={() => toggleFilter('playType', pt)}
                                                />
                                                <span className={`text-sm font-bold ${activeFilters.playType.includes(pt) ? 'text-slate-900' : 'text-slate-500 group-hover:text-slate-700'}`}>{pt}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Age Filter */}
                            {availableFilters.age && (
                                <div>
                                    <h3 className="font-black text-xs uppercase tracking-[0.2em] text-slate-400 mb-4">Age Group</h3>
                                    <div className="space-y-2">
                                        {availableFilters.age.map(age => (
                                            <label key={age} className="flex items-center gap-3 cursor-pointer group">
                                                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${activeFilters.age.includes(age) ? `${categoryBg} border-transparent` : 'border-slate-200 group-hover:border-slate-300'}`}>
                                                    {activeFilters.age.includes(age) && <Check className="w-3 h-3 text-white" />}
                                                </div>
                                                <input 
                                                    type="checkbox" 
                                                    className="hidden" 
                                                    checked={activeFilters.age.includes(age)}
                                                    onChange={() => toggleFilter('age', age)}
                                                />
                                                <span className={`text-sm font-bold ${activeFilters.age.includes(age) ? 'text-slate-900' : 'text-slate-500 group-hover:text-slate-700'}`}>{age} Years</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* SubCategory Filter */}
                            {availableFilters.subCategory && (
                                <div>
                                    <h3 className="font-black text-xs uppercase tracking-[0.2em] text-slate-400 mb-4">Category</h3>
                                    <div className="space-y-2">
                                        {availableFilters.subCategory.map(sub => (
                                            <label key={sub} className="flex items-center gap-3 cursor-pointer group">
                                                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${activeFilters.subCategory.includes(sub) ? `${categoryBg} border-transparent` : 'border-slate-200 group-hover:border-slate-300'}`}>
                                                    {activeFilters.subCategory.includes(sub) && <Check className="w-3 h-3 text-white" />}
                                                </div>
                                                <input 
                                                    type="checkbox" 
                                                    className="hidden" 
                                                    checked={activeFilters.subCategory.includes(sub)}
                                                    onChange={() => toggleFilter('subCategory', sub)}
                                                />
                                                <span className={`text-sm font-bold ${activeFilters.subCategory.includes(sub) ? 'text-slate-900' : 'text-slate-500 group-hover:text-slate-700'}`}>{sub}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Card Type Filter */}
                            {availableFilters.cardType && (
                                <div>
                                    <h3 className="font-black text-xs uppercase tracking-[0.2em] text-slate-400 mb-4">Card Game</h3>
                                    <div className="space-y-2">
                                        {availableFilters.cardType.map(type => (
                                            <label key={type} className="flex items-center gap-3 cursor-pointer group">
                                                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${activeFilters.cardType.includes(type) ? `${categoryBg} border-transparent` : 'border-slate-200 group-hover:border-slate-300'}`}>
                                                    {activeFilters.cardType.includes(type) && <Check className="w-3 h-3 text-white" />}
                                                </div>
                                                <input 
                                                    type="checkbox" 
                                                    className="hidden" 
                                                    checked={activeFilters.cardType.includes(type)}
                                                    onChange={() => toggleFilter('cardType', type)}
                                                />
                                                <span className={`text-sm font-bold ${activeFilters.cardType.includes(type) ? 'text-slate-900' : 'text-slate-500 group-hover:text-slate-700'}`}>{type}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Gift Type Filter */}
                            {availableFilters.giftType && (
                                <div>
                                    <h3 className="font-black text-xs uppercase tracking-[0.2em] text-slate-400 mb-4">Gift Type</h3>
                                    <div className="space-y-2">
                                        {availableFilters.giftType.map(type => (
                                            <label key={type} className="flex items-center gap-3 cursor-pointer group">
                                                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${activeFilters.giftType.includes(type) ? `${categoryBg} border-transparent` : 'border-slate-200 group-hover:border-slate-300'}`}>
                                                    {activeFilters.giftType.includes(type) && <Check className="w-3 h-3 text-white" />}
                                                </div>
                                                <input 
                                                    type="checkbox" 
                                                    className="hidden" 
                                                    checked={activeFilters.giftType.includes(type)}
                                                    onChange={() => toggleFilter('giftType', type)}
                                                />
                                                <span className={`text-sm font-bold ${activeFilters.giftType.includes(type) ? 'text-slate-900' : 'text-slate-500 group-hover:text-slate-700'}`}>{type}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="flex-1">
                        {/* Controls Bar */}
                        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8">
                            <p className="text-slate-500 font-bold text-sm">{categoryProducts.length} Products Found</p>
                            
                            <div className="flex gap-3 w-full sm:w-auto">
                                <button 
                                    onClick={() => setIsFilterOpen(!isFilterOpen)}
                                    className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-white border-2 border-slate-100 rounded-full hover:border-candy-blue transition-all text-[10px] font-black tracking-[0.2em] shadow-sm uppercase text-slate-400 hover:text-candy-blue group`}
                                >
                                    <Filter className={`w-4 h-4`} />
                                    Filter
                                </button>

                                <div className="relative flex-1 sm:flex-none" onClick={(e) => e.stopPropagation()}>
                                    <button
                                        onClick={() => setIsSortOpen(!isSortOpen)}
                                        className={`w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-white border-2 rounded-full transition-all text-[10px] font-black tracking-[0.2em] shadow-sm uppercase ${isSortOpen ? 'border-candy-blue text-candy-blue' : `border-slate-100 hover:border-candy-blue text-slate-400 hover:text-candy-blue`}`}
                                    >
                                        <SlidersHorizontal className="w-4 h-4" />
                                        {sortOption === 'recommended' ? 'Sort' : sortOption === 'low-high' ? 'Price: Low-High' : 'Price: High-Low'}
                                    </button>

                                    {isSortOpen && (
                                        <div className="absolute right-0 top-full mt-3 w-full sm:w-56 bg-white rounded-3xl shadow-xl border-2 border-slate-100 p-2 z-50">
                                            <button
                                                className={`w-full text-left px-4 py-3 rounded-2xl text-[10px] font-black tracking-widest transition-all uppercase mb-1 ${sortOption === 'recommended' ? `${categoryBg} text-white shadow-md` : 'hover:bg-slate-50 text-slate-500'}`}
                                                onClick={() => { setSortOption('recommended'); setIsSortOpen(false); }}
                                            >
                                                Recommended
                                            </button>
                                            <button
                                                className={`w-full text-left px-4 py-3 rounded-2xl text-[10px] font-black tracking-widest transition-all uppercase mb-1 ${sortOption === 'low-high' ? `${categoryBg} text-white shadow-md` : 'hover:bg-slate-50 text-slate-500'}`}
                                                onClick={() => { setSortOption('low-high'); setIsSortOpen(false); }}
                                            >
                                                Price: Low to High
                                            </button>
                                            <button
                                                className={`w-full text-left px-4 py-3 rounded-2xl text-[10px] font-black tracking-widest transition-all uppercase ${sortOption === 'high-low' ? `${categoryBg} text-white shadow-md` : 'hover:bg-slate-50 text-slate-500'}`}
                                                onClick={() => { setSortOption('high-low'); setIsSortOpen(false); }}
                                            >
                                                Price: High to Low
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Product Grid */}
                        {categoryProducts.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                                {categoryProducts.map((product, index) => {
                                    const uniqueKey = product._id || product.id || `category-${index}`;
                                    return (
                                        <motion.div
                                            layout
                                            key={uniqueKey}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.4, delay: index * 0.05 }}
                                        >
                                            <ProductCard product={product} />
                                        </motion.div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-32 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                                <p className="text-2xl font-black text-slate-300 tracking-tighter mb-4 uppercase italic">No items match your filters.</p>
                                <button 
                                    onClick={() => setActiveFilters({ age: [], subCategory: [], cardType: [] })}
                                    className="text-candy-blue font-bold text-sm uppercase tracking-widest hover:underline"
                                >
                                    Clear all filters
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CategoryPage;
