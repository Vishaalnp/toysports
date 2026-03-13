import React, { useEffect, useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import ProductCard from '../components/ui/ProductCard';
import { Search, X } from 'lucide-react';
import { useShop } from '../context/ShopContext';

const SearchPage = () => {
    const { products } = useShop();
    const location = useLocation();
    const navigate = useNavigate();
    const [searchResults, setSearchResults] = useState([]);
    const [query, setQuery] = useState('');
    const [inputValue, setInputValue] = useState('');

    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const q = searchParams.get('q') || '';
        setQuery(q);
        setInputValue(q);

        if (q) {
            const results = products.filter(product =>
                product.name.toLowerCase().includes(q.toLowerCase()) ||
                product.description.toLowerCase().includes(q.toLowerCase()) ||
                product.category.toLowerCase().includes(q.toLowerCase())
            );
            setSearchResults(results);
        } else {
            setSearchResults([]);
        }
    }, [location.search, products]);

    const handleSearch = (e) => {
        e.preventDefault();
        if (inputValue.trim()) {
            navigate(`/search?q=${encodeURIComponent(inputValue.trim())}`);
        }
    };

    const clearSearch = () => {
        setInputValue('');
        setQuery('');
        setSearchResults([]);
        navigate('/search');
    };

    return (
        <div className="pt-24 pb-12 min-h-screen bg-slate-50">
            <div className="container mx-auto px-6">
                <div className="max-w-6xl mx-auto">
                    {/* Search Input */}
                    <div className="mb-12">
                        <div className="flex items-center gap-4 mb-6">
                            <Search className="text-candy-blue" size={32} />
                            <h1 className="text-3xl md:text-4xl font-black text-slate-800 uppercase tracking-tight">
                                Search Products
                            </h1>
                        </div>
                        
                        <form onSubmit={handleSearch} className="relative max-w-2xl">
                            <input
                                type="text"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                placeholder="Search for toys, sports equipment, cards, and more..."
                                className="w-full px-6 py-4 pr-24 rounded-xl border-2 border-slate-200 focus:border-candy-blue focus:ring-4 focus:ring-candy-blue/10 outline-none transition-all text-slate-700 font-semibold placeholder:text-slate-400"
                                autoFocus
                            />
                            {inputValue && (
                                <button
                                    type="button"
                                    onClick={clearSearch}
                                    className="absolute right-20 top-1/2 -translate-y-1/2 p-2 hover:bg-slate-100 rounded-lg transition-colors"
                                >
                                    <X size={20} className="text-slate-400" />
                                </button>
                            )}
                            <button
                                type="submit"
                                className="absolute right-2 top-1/2 -translate-y-1/2 px-6 py-2 bg-gradient-candy text-white rounded-lg font-bold hover:scale-105 transition-all"
                            >
                                Search
                            </button>
                        </form>
                    </div>

                    {/* Results */}
                    {query ? (
                        <>
                            <div className="mb-6">
                                <p className="text-slate-600 font-semibold">
                                    {searchResults.length > 0 
                                        ? `Found ${searchResults.length} ${searchResults.length === 1 ? 'product' : 'products'} for "${query}"`
                                        : `No products found for "${query}"`
                                    }
                                </p>
                            </div>

                            {searchResults.length > 0 ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                    {searchResults.map((product, index) => {
                                        const uniqueKey = product._id || product.id || `search-${product.name}-${index}`;
                                        return (
                                            <ProductCard key={uniqueKey} product={product} />
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="text-center py-20 bg-white rounded-xl shadow-sm border-2 border-slate-100">
                                    <div className="mb-4">
                                        <Search className="mx-auto text-slate-300" size={64} />
                                    </div>
                                    <p className="text-xl text-slate-600 font-bold mb-2">No products found</p>
                                    <p className="text-slate-500 mb-6">Try searching with different keywords</p>
                                    <Link 
                                        to="/" 
                                        className="inline-block px-6 py-3 bg-gradient-candy text-white rounded-xl font-bold hover:scale-105 transition-all"
                                    >
                                        Browse All Products
                                    </Link>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="text-center py-20 bg-white rounded-xl shadow-sm border-2 border-slate-100">
                            <Search className="mx-auto text-slate-300 mb-4" size={64} />
                            <p className="text-xl text-slate-600 font-bold mb-2">Start searching</p>
                            <p className="text-slate-500">Enter a keyword to find your favorite products</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SearchPage;
