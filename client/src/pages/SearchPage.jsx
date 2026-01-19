import React, { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import ProductCard from '../components/ui/ProductCard';
import { Search } from 'lucide-react';
import { useShop } from '../context/ShopContext';

const SearchPage = () => {
    const { products } = useShop();
    const location = useLocation();
    const [searchResults, setSearchResults] = useState([]);
    const [query, setQuery] = useState('');

    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const q = searchParams.get('q') || '';
        setQuery(q);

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

    return (
        <div className="pt-24 pb-12 min-h-screen bg-gray-50">
            <div className="container mx-auto px-4">
                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center gap-3 mb-8">
                        <Search className="text-secondary" size={32} />
                        <h1 className="text-3xl font-serif font-bold text-primary">
                            Search Results for "{query}"
                        </h1>
                    </div>

                    {searchResults.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {searchResults.map((product, index) => {
                                const uniqueKey = product._id || product.id || `search-${product.name}-${index}`;
                                return (
                                    <ProductCard key={uniqueKey} product={product} />
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-20 bg-white rounded-lg shadow-sm">
                            <p className="text-xl text-gray-500 mb-4">No products found matching "{query}"</p>
                            <Link to="/" className="text-secondary font-bold hover:underline">
                                Return to Home
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SearchPage;
