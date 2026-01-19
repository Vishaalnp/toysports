import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-white border-t border-slate-100 text-slate-500 pt-24 pb-12 relative overflow-hidden">
            {/* Subtle Candy Wash in Footer */}
            <div className="absolute bottom-0 left-0 w-full h-[300px] bg-gradient-candy opacity-[0.1] blur-[100px] pointer-events-none"></div>

            <div className="container mx-auto px-6 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-20">
                    {/* Brand */}
                    <div className="col-span-1 md:col-span-1">
                        <div className="flex items-center gap-3 mb-8 group">
                            <div className="w-10 h-10 bg-gradient-candy rounded-full flex items-center justify-center text-white shadow-lg">
                                <Sparkles size={20} strokeWidth={2.5} />
                            </div>
                            <h3 className="text-2xl font-black tracking-tighter uppercase text-slate-800">Toy<span className="text-candy-blue">Wonder</span></h3>
                        </div>
                        <p className="text-slate-500 text-sm leading-relaxed font-bold">
                            Magical toys and awesome sports gear for the happiest kids on Earth! Let's play together!
                        </p>
                    </div>

                    {/* Links */}
                    <div>
                        <h4 className="text-xs font-black tracking-[0.2em] uppercase mb-8 text-slate-800">Explore</h4>
                        <ul className="space-y-4 text-sm text-slate-500 font-bold">
                            <li><Link to="/category/toys" className="hover:text-candy-blue transition-all duration-300 flex items-center gap-2 group"><span className="w-2 h-2 bg-candy-blue rounded-full transition-all group-hover:scale-150"></span> Shop Toys</Link></li>
                            <li><Link to="/category/sports" className="hover:text-candy-purple transition-all duration-300 flex items-center gap-2 group"><span className="w-2 h-2 bg-candy-purple rounded-full transition-all group-hover:scale-150"></span> Sports Gear</Link></li>
                            <li><Link to="/trending" className="hover:text-candy-pink transition-all duration-300 flex items-center gap-2 group"><span className="w-2 h-2 bg-candy-pink rounded-full transition-all group-hover:scale-150"></span> New Stuff</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-xs font-black tracking-[0.2em] uppercase mb-8 text-slate-800">Help</h4>
                        <ul className="space-y-4 text-sm text-slate-500 font-bold">
                            <li><Link to="/dashboard" className="hover:text-candy-blue transition-all duration-300 flex items-center gap-2 group"><span className="w-2 h-2 bg-candy-blue rounded-full transition-all group-hover:scale-150"></span> My Orders</Link></li>
                            <li><Link to="/returns" className="hover:text-candy-purple transition-all duration-300 flex items-center gap-2 group"><span className="w-2 h-2 bg-candy-purple rounded-full transition-all group-hover:scale-150"></span> Returns</Link></li>
                            <li><Link to="/contact" className="hover:text-candy-pink transition-all duration-300 flex items-center gap-2 group"><span className="w-2 h-2 bg-candy-pink rounded-full transition-all group-hover:scale-150"></span> Contact Us</Link></li>
                        </ul>
                    </div>

                    {/* Newsletter */}
                    <div>
                        <h4 className="text-xs font-black tracking-[0.2em] uppercase mb-8 text-slate-800">Fun Club</h4>
                        <p className="text-[10px] text-slate-500 font-bold tracking-widest uppercase mb-6">Join for fun updates and surprises!</p>
                        <form className="flex gap-2">
                            <input
                                type="email"
                                placeholder="Your email..."
                                className="bg-slate-50 focus:bg-white border-2 border-slate-100 rounded-full px-5 py-3 text-xs font-bold tracking-wide w-full outline-none focus:ring-2 focus:ring-candy-blue/20 transition-all text-slate-700 placeholder:text-slate-400"
                            />
                            <button className="bg-candy-blue text-white px-6 py-3 rounded-full font-black text-[10px] tracking-widest transition-all uppercase hover:bg-candy-purple hover:scale-105 shadow-lg hover:shadow-candy-purple/30">
                                JOIN
                            </button>
                        </form>
                    </div>
                </div>

                <div className="border-t border-slate-100 pt-12 flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] font-black tracking-[0.2em] text-slate-400">
                    <div className="flex gap-8">
                        <Link to="/terms" className="hover:text-candy-blue transition-colors">TERMS</Link>
                        <Link to="/privacy" className="hover:text-candy-blue transition-colors">PRIVACY</Link>
                        <Link to="/accessibility" className="hover:text-candy-blue transition-colors">ACCESSIBILITY</Link>
                        <Link to="/admin" className="hover:text-candy-purple transition-colors">ADMIN</Link>
                    </div>
                    <div>&copy; {new Date().getFullYear()} TOY WONDERLAND</div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
