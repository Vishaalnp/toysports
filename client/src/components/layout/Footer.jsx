import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, MapPin, Phone, Mail, Facebook, Twitter, Instagram, Youtube, CreditCard, ShieldCheck, Truck, Heart } from 'lucide-react';

const Footer = () => {
    const [email, setEmail] = useState('');
    const [newsletterStatus, setNewsletterStatus] = useState('');

    const handleNewsletterSubmit = (e) => {
        e.preventDefault();
        if (email) {
            setNewsletterStatus('success');
            setEmail('');
            setTimeout(() => setNewsletterStatus(''), 3000);
        }
    };

    return (
        <footer className="bg-white border-t border-slate-100 text-slate-500 pt-24 pb-12 relative overflow-hidden">
            {/* Subtle Candy Wash in Footer */}
            <div className="absolute bottom-0 left-0 w-full h-[300px] bg-gradient-candy opacity-[0.1] blur-[100px] pointer-events-none"></div>

            <div className="container mx-auto px-6 relative z-10">
                {/* Main Footer Content */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
                    {/* Brand & About */}
                    <div className="lg:col-span-2">
                        <div className="flex items-center gap-3 mb-6 group">
                            <div className="w-12 h-12 bg-gradient-candy rounded-full flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
                                <Sparkles size={24} strokeWidth={2.5} />
                            </div>
                            <h3 className="text-3xl font-black tracking-tighter uppercase text-slate-800">
                                Toy<span className="text-candy-blue">Sports</span>
                            </h3>
                        </div>
                        <p className="text-slate-600 text-sm leading-relaxed mb-6 max-w-md">
                            Your one-stop destination for premium toys, sports equipment, collectible cards, and gifts. 
                            Bringing joy and excitement to children and families since 2020.
                        </p>
                        
                        {/* Contact Info */}
                        <div className="space-y-3 mb-6">
                            <div className="flex items-start gap-3 text-sm">
                                <MapPin size={18} className="text-candy-blue mt-0.5 flex-shrink-0" />
                                <span className="text-slate-600">1234 Play Street, Toy City, TC 12345</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <Phone size={18} className="text-candy-purple flex-shrink-0" />
                                <a href="tel:+1234567890" className="text-slate-600 hover:text-candy-purple transition-colors">
                                    +1 (234) 567-890
                                </a>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <Mail size={18} className="text-candy-pink flex-shrink-0" />
                                <a href="mailto:support@toysports.com" className="text-slate-600 hover:text-candy-pink transition-colors">
                                    support@toysports.com
                                </a>
                            </div>
                        </div>

                        {/* Social Media */}
                        <div className="flex gap-3">
                            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" 
                               className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-candy-blue hover:text-white transition-all transform hover:scale-110">
                                <Facebook size={18} />
                            </a>
                            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer"
                               className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-candy-blue hover:text-white transition-all transform hover:scale-110">
                                <Twitter size={18} />
                            </a>
                            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"
                               className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-candy-pink hover:text-white transition-all transform hover:scale-110">
                                <Instagram size={18} />
                            </a>
                            <a href="https://youtube.com" target="_blank" rel="noopener noreferrer"
                               className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-candy-red hover:text-white transition-all transform hover:scale-110">
                                <Youtube size={18} />
                            </a>
                        </div>
                    </div>

                    {/* Shop Categories */}
                    <div>
                        <h4 className="text-xs font-black tracking-[0.2em] uppercase mb-6 text-slate-800">Shop</h4>
                        <ul className="space-y-3 text-sm">
                            <li>
                                <Link to="/category/toys" className="text-slate-600 hover:text-candy-blue transition-all duration-300 flex items-center gap-2 group">
                                    <span className="w-1.5 h-1.5 bg-candy-blue rounded-full transition-all group-hover:scale-150"></span>
                                    Toys
                                </Link>
                            </li>
                            <li>
                                <Link to="/category/sports" className="text-slate-600 hover:text-candy-purple transition-all duration-300 flex items-center gap-2 group">
                                    <span className="w-1.5 h-1.5 bg-candy-purple rounded-full transition-all group-hover:scale-150"></span>
                                    Sports Equipment
                                </Link>
                            </li>
                            <li>
                                <Link to="/category/cards" className="text-slate-600 hover:text-candy-pink transition-all duration-300 flex items-center gap-2 group">
                                    <span className="w-1.5 h-1.5 bg-candy-pink rounded-full transition-all group-hover:scale-150"></span>
                                    Collectible Cards
                                </Link>
                            </li>
                            <li>
                                <Link to="/category/gifts" className="text-slate-600 hover:text-candy-yellow transition-all duration-300 flex items-center gap-2 group">
                                    <span className="w-1.5 h-1.5 bg-candy-yellow rounded-full transition-all group-hover:scale-150"></span>
                                    Gifts
                                </Link>
                            </li>
                            <li>
                                <Link to="/wishlist" className="text-slate-600 hover:text-candy-red transition-all duration-300 flex items-center gap-2 group">
                                    <span className="w-1.5 h-1.5 bg-candy-red rounded-full transition-all group-hover:scale-150"></span>
                                    Wishlist
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Customer Service */}
                    <div>
                        <h4 className="text-xs font-black tracking-[0.2em] uppercase mb-6 text-slate-800">Customer Service</h4>
                        <ul className="space-y-3 text-sm">
                            <li>
                                <Link to="/dashboard" className="text-slate-600 hover:text-candy-blue transition-all duration-300 flex items-center gap-2 group">
                                    <span className="w-1.5 h-1.5 bg-candy-blue rounded-full transition-all group-hover:scale-150"></span>
                                    My Account
                                </Link>
                            </li>
                            <li>
                                <Link to="/cart" className="text-slate-600 hover:text-candy-purple transition-all duration-300 flex items-center gap-2 group">
                                    <span className="w-1.5 h-1.5 bg-candy-purple rounded-full transition-all group-hover:scale-150"></span>
                                    Shopping Cart
                                </Link>
                            </li>
                            <li>
                                <Link to="/checkout" className="text-slate-600 hover:text-candy-pink transition-all duration-300 flex items-center gap-2 group">
                                    <span className="w-1.5 h-1.5 bg-candy-pink rounded-full transition-all group-hover:scale-150"></span>
                                    Checkout
                                </Link>
                            </li>
                            <li>
                                <Link to="/about" className="text-slate-600 hover:text-candy-yellow transition-all duration-300 flex items-center gap-2 group">
                                    <span className="w-1.5 h-1.5 bg-candy-yellow rounded-full transition-all group-hover:scale-150"></span>
                                    About Us
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Newsletter */}
                    <div>
                        <h4 className="text-xs font-black tracking-[0.2em] uppercase mb-6 text-slate-800">Newsletter</h4>
                        <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                            Subscribe to get special offers, free giveaways, and exclusive deals!
                        </p>
                        <form onSubmit={handleNewsletterSubmit} className="space-y-3">
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                                required
                                className="bg-slate-50 focus:bg-white border-2 border-slate-100 rounded-lg px-4 py-3 text-sm w-full outline-none focus:ring-2 focus:ring-candy-blue/20 focus:border-candy-blue transition-all text-slate-700 placeholder:text-slate-400"
                            />
                            <button 
                                type="submit"
                                className="w-full bg-gradient-candy text-white px-6 py-3 rounded-lg font-bold text-sm transition-all hover:scale-105 shadow-lg hover:shadow-candy-purple/30 transform"
                            >
                                Subscribe
                            </button>
                            {newsletterStatus === 'success' && (
                                <p className="text-xs text-candy-blue font-semibold">
                                    ✓ Successfully subscribed!
                                </p>
                            )}
                        </form>
                    </div>
                </div>

                {/* Trust Badges */}
                <div className="border-t border-b border-slate-100 py-8 mb-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-12 h-12 rounded-full bg-candy-blue/10 flex items-center justify-center">
                                <Truck className="text-candy-blue" size={24} />
                            </div>
                            <h5 className="font-bold text-xs text-slate-800 uppercase tracking-wide">Free Shipping</h5>
                            <p className="text-xs text-slate-500">On orders over $50</p>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-12 h-12 rounded-full bg-candy-purple/10 flex items-center justify-center">
                                <ShieldCheck className="text-candy-purple" size={24} />
                            </div>
                            <h5 className="font-bold text-xs text-slate-800 uppercase tracking-wide">Secure Payment</h5>
                            <p className="text-xs text-slate-500">100% protected</p>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-12 h-12 rounded-full bg-candy-pink/10 flex items-center justify-center">
                                <Heart className="text-candy-pink" size={24} />
                            </div>
                            <h5 className="font-bold text-xs text-slate-800 uppercase tracking-wide">Quality Guaranteed</h5>
                            <p className="text-xs text-slate-500">Premium products</p>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-12 h-12 rounded-full bg-candy-yellow/10 flex items-center justify-center">
                                <CreditCard className="text-candy-yellow" size={24} />
                            </div>
                            <h5 className="font-bold text-xs text-slate-800 uppercase tracking-wide">Easy Returns</h5>
                            <p className="text-xs text-slate-500">30-day policy</p>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="flex flex-col md:flex-row justify-between items-center gap-6 text-xs">
                    <div className="text-slate-500 text-center md:text-left">
                        <p className="font-semibold">
                            &copy; {new Date().getFullYear()} ToySports. All rights reserved.
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                            Made with <Heart className="inline w-3 h-3 text-candy-red" fill="currentColor" /> for happy kids everywhere
                        </p>
                    </div>
                    
                    <div className="flex flex-wrap justify-center gap-6 text-slate-500">
                        <Link to="/about" className="hover:text-candy-blue transition-colors font-semibold">
                            About Us
                        </Link>
                        <Link to="/contact" className="hover:text-candy-blue transition-colors font-semibold">
                            Contact
                        </Link>
                        <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-candy-blue transition-colors font-semibold">
                            Terms of Service
                        </a>
                        <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-candy-blue transition-colors font-semibold">
                            Privacy Policy
                        </a>
                    </div>

                    {/* Payment Methods */}
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 font-semibold mr-2">We Accept:</span>
                        <div className="flex gap-2">
                            <div className="w-10 h-6 bg-slate-100 rounded flex items-center justify-center text-[8px] font-bold text-slate-600">
                                VISA
                            </div>
                            <div className="w-10 h-6 bg-slate-100 rounded flex items-center justify-center text-[8px] font-bold text-slate-600">
                                MC
                            </div>
                            <div className="w-10 h-6 bg-slate-100 rounded flex items-center justify-center text-[8px] font-bold text-slate-600">
                                AMEX
                            </div>
                            <div className="w-10 h-6 bg-slate-100 rounded flex items-center justify-center text-[8px] font-bold text-slate-600">
                                PP
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
