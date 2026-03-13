import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, User, Search, Menu, X, Heart, Crown, Rocket } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { motion, AnimatePresence } from 'framer-motion';

const Header = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const { cart, currentUser, logout } = useShop();
    const location = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const cartItemCount = cart?.reduce((total, item) => total + (item.quantity || 1), 0) || 0;
    const isHome = location.pathname === '/';

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navLinks = currentUser?.role === 'admin' 
        ? [
            { path: '/admin', label: 'Admin Panel' },
            { path: '/', label: 'Home' },
            { path: '/category/toys', label: 'Toys' },
            { path: '/category/sports', label: 'Sports' },
            { path: '/category/cards', label: 'Cards' },
            { path: '/category/gifts', label: 'Gifts' },
            { path: '/about', label: 'About' },
        ]
        : [
            { path: '/', label: 'Home' },
            { path: '/category/toys', label: 'Toys' },
            { path: '/category/sports', label: 'Sports' },
            { path: '/category/cards', label: 'Cards' },
            { path: '/category/gifts', label: 'Gifts' },
            { path: '/about', label: 'About' },
        ];

    // Dynamic styles based on scroll and page
    const headerClass = `fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        isScrolled || !isHome 
            ? 'bg-white/90 backdrop-blur-md shadow-sm py-4' 
            : 'bg-transparent py-6'
    }`;

    const textColorClass = isScrolled || !isHome ? 'text-slate-800' : 'text-white';
    const logoColorClass = isScrolled || !isHome ? 'text-royal-blue' : 'text-white';
    const logoBgClass = isScrolled || !isHome ? 'bg-royal-blue text-white' : 'bg-white text-royal-blue';

    return (
        <header className={headerClass}>
            <div className='container mx-auto px-6 flex items-center justify-between'>
                {/* Logo */}
                <Link to='/' className='flex items-center gap-2 group'>
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shadow-lg transition-colors duration-300 ${logoBgClass}`}>
                        <Rocket size={20} strokeWidth={1.5} />
                    </div>
                    <span className={`text-2xl font-serif font-bold tracking-tight ${logoColorClass}`}>
                        Toy<span className={isScrolled || !isHome ? 'text-royal-gold' : 'text-yellow-400'}>Sports</span>
                    </span>
                </Link>

                {/* Navigation */}
                <nav className='hidden md:flex items-center gap-8'>
                    {navLinks.map((link) => {
                        const isActive = location.pathname === link.path;
                        return (
                            <Link 
                                key={link.path}
                                to={link.path} 
                                className={`text-sm font-medium tracking-wide transition-all duration-300 relative group ${textColorClass}`}
                            >
                                {link.label}
                                <span className={`absolute -bottom-1 left-0 w-full h-0.5 transform origin-left transition-transform duration-300 scale-x-0 group-hover:scale-x-100 ${isScrolled || !isHome ? 'bg-royal-gold' : 'bg-yellow-400'}`}></span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Actions */}
                <div className={`flex items-center gap-4 ${textColorClass}`}>
                    <Link 
                        to='/search'
                        className='hover:opacity-70 transition-opacity'
                    >
                        <Search size={20} strokeWidth={1.5} />
                    </Link>

                    <Link 
                        to='/wishlist' 
                        className='hover:opacity-70 transition-opacity'
                    >
                        <Heart size={20} strokeWidth={1.5} />
                    </Link>

                    <Link 
                        to='/cart' 
                        className='relative hover:opacity-70 transition-opacity'
                    >
                        <ShoppingCart size={20} strokeWidth={1.5} />
                        {cartItemCount > 0 && (
                            <span className='absolute -top-2 -right-2 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold'>
                                {cartItemCount}
                            </span>
                        )}
                    </Link>

                    {currentUser ? (
                        <Link to='/dashboard' className='ml-2 flex items-center gap-2 group relative'>
                            <div className='relative'>
                                <img 
                                    src={currentUser.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}&background=random&size=100`}
                                    alt={currentUser.name}
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}&background=random&size=100`;
                                    }}
                                    className='w-10 h-10 rounded-full object-cover border-2 border-white shadow-lg group-hover:scale-110 transition-transform'
                                    loading="lazy"
                                />
                                <div className='absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full'></div>
                            </div>
                            <span className={`hidden lg:block text-sm font-medium ${textColorClass}`}>
                                {currentUser.name.split(' ')[0]}
                            </span>
                        </Link>
                    ) : (
                        <Link 
                            to='/login' 
                            className={`ml-2 px-6 py-2 rounded-lg text-sm font-medium transition-colors shadow-md ${
                                isScrolled || !isHome 
                                    ? 'bg-royal-blue text-white hover:bg-royal-gold' 
                                    : 'bg-white text-royal-blue hover:bg-slate-100'
                            }`}
                        >
                            Login
                        </Link>
                    )}

                    {/* Mobile Menu Toggle */}
                    <button 
                        className='md:hidden ml-2 hover:opacity-70 transition-opacity'
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className='md:hidden bg-white border-t border-slate-200 overflow-hidden'
                    >
                        <nav className='container mx-auto px-6 py-6 flex flex-col gap-4'>
                            {navLinks.map((link) => (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className={`text-sm font-medium tracking-wide transition-colors py-2 ${
                                        location.pathname === link.path 
                                            ? 'text-royal-blue font-bold' 
                                            : 'text-slate-600 hover:text-royal-blue'
                                    }`}
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </nav>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
};

export default Header;
