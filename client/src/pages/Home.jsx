import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import ProductCard from '../components/ui/ProductCard';
import { ArrowRight, Sparkles, Zap, Star, ShieldCheck, Truck, Gift } from 'lucide-react';

const SectionHeader = ({ title, subtitle, linkTo, linkText = "View All", colorClass = "text-candy-blue" }) => (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
        <div>
            <div className="flex items-center gap-3 mb-3">
                <span className="w-12 h-[4px] bg-gradient-candy rounded-full"></span>
                <span className={`${colorClass} font-black tracking-[0.2em] text-xs uppercase`}>Fun Zone</span>
            </div>
            <h2 className="text-4xl lg:text-6xl font-black text-slate-800 mb-2 tracking-tight uppercase">{title}<span className="text-candy-red">!</span></h2>
            <p className="text-slate-500 font-bold text-sm tracking-wide max-w-md">{subtitle}</p>
        </div>
        {linkTo && (
            <Link to={linkTo} className="px-8 py-3 bg-white border-2 border-slate-100 rounded-full text-slate-700 font-black hover:bg-candy-yellow hover:text-slate-900 hover:border-candy-yellow transition-all flex items-center gap-3 group text-xs tracking-[0.1em] uppercase shadow-lg">
                {linkText}
                <ArrowRight className="w-5 h-5 transform group-hover:translate-x-1 transition-transform text-candy-red" />
            </Link>
        )}
    </div>
);

const Home = () => {
    const { products } = useShop();

    // Categorize dynamic products
    const trendingProducts = products.filter(p => p.isTrending).slice(0, 8);

    return (
        <div className="bg-background min-h-screen selection:bg-candy-yellow selection:text-slate-900 overflow-x-hidden">

            {/* Hero Section */}
            <section className="relative min-h-screen w-full flex items-center overflow-hidden">
                {/* Background Image */}
                <div className="absolute inset-0 z-0">
                    <img
                        src="https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?q=80&w=2070&auto=format&fit=crop"
                        alt="Happy child playing"
                        className="w-full h-full object-cover"
                    />
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 via-slate-900/40 to-transparent"></div>
                </div>

                <div className="container mx-auto px-6 md:px-12 relative z-10 pt-20">
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="max-w-3xl"
                    >

                        <h1 className="text-6xl md:text-7xl lg:text-9xl font-black text-white tracking-tight mb-8 leading-[1.1]">
                            Playtime <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Reimagined</span>
                        </h1>

                        <p className="text-slate-100 text-xl md:text-2xl mb-12 font-medium leading-relaxed max-w-xl">
                            Discover a curated collection of toys that inspire creativity, learning, and endless joy for your little ones.
                        </p>

                        <div className="flex flex-wrap gap-6">
                            <Link to="/category/all" className="px-10 py-5 bg-yellow-400 text-slate-900 rounded-full font-black tracking-wide hover:bg-yellow-300 transition-all shadow-xl shadow-yellow-400/20 flex items-center gap-3 text-lg">
                                Shop Now <ArrowRight size={22} />
                            </Link>
                            <Link to="/category/sports" className="px-10 py-5 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full font-black tracking-wide hover:bg-white/20 transition-all text-lg">
                                Outdoor Gear
                            </Link>
                        </div>
                    </motion.div>
                </div>

                {/* Scroll Indicator */}
                <motion.div
                    className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 opacity-60 z-10"
                    animate={{ y: [0, 10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                >
                    <span className="text-xs uppercase tracking-[0.2em] text-white font-bold">Scroll Down</span>
                    <div className="w-px h-16 bg-gradient-to-b from-white to-transparent"></div>
                </motion.div>
            </section>

            {/* Features Bar - Floating overlap */}
            <div className="container mx-auto px-6 md:px-12 mt-12 relative z-20 mb-32">
                <div className="bg-white p-10 rounded-[2.5rem] grid grid-cols-1 md:grid-cols-3 gap-10 shadow-2xl shadow-slate-200/50 border border-slate-100">
                    <div className="flex items-center gap-4 group">
                        <div className="w-16 h-16 rounded-2xl bg-yellow-50 flex items-center justify-center text-yellow-500 group-hover:scale-110 transition-transform">
                            <Zap size={32} className="fill-current" />
                        </div>
                        <div>
                            <h3 className="text-slate-800 font-black uppercase tracking-wider text-sm">Super Fast</h3>
                            <p className="text-slate-400 text-xs font-bold">Zoom! Delivery in a flash</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 group">
                        <div className="w-16 h-16 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-500 group-hover:scale-110 transition-transform">
                            <Star size={32} className="fill-current" />
                        </div>
                        <div>
                            <h3 className="text-slate-800 font-black uppercase tracking-wider text-sm">Top Quality</h3>
                            <p className="text-slate-400 text-xs font-bold">Only the best for you</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 group">
                        <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
                            <Sparkles size={32} className="fill-current" />
                        </div>
                        <div>
                            <h3 className="text-slate-800 font-black uppercase tracking-wider text-sm">New Magic</h3>
                            <p className="text-slate-400 text-xs font-bold">Fresh toys every week</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Trending Section */}
            <section className="container mx-auto px-6 md:px-12 mb-40">
                <SectionHeader
                    title="Trending Now"
                    subtitle="The coolest toys everyone is talking about!"
                    colorClass="text-candy-blue"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {trendingProducts.map((product, index) => (
                        <motion.div
                            key={product.id || product._id || `trending-${index}`}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <ProductCard product={product} />
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Categories Split Section */}
            <section className="container mx-auto px-6 md:px-12 mb-40">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <Link to="/category/toys" className="group relative h-[500px] rounded-[3rem] overflow-hidden shadow-2xl">
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/90 to-blue-900/90 z-10 opacity-60 group-hover:opacity-40 transition-opacity"></div>
                        <img src="https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&q=80" alt="Toys" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />

                        {/* Decorative circles */}
                        <div className="absolute top-10 right-10 w-20 h-20 bg-white/20 rounded-full blur-xl group-hover:scale-150 transition-transform duration-700"></div>

                        <div className="absolute bottom-0 left-0 p-12 z-20">
                            <div className="bg-white/20 backdrop-blur-md px-5 py-2 rounded-full inline-block mb-6">
                                <span className="text-white text-xs font-black tracking-widest uppercase">Imagine</span>
                            </div>
                            <h3 className="text-6xl font-black text-white uppercase tracking-tighter mb-4 drop-shadow-md">Toys</h3>
                            <p className="text-white/90 max-w-xs text-lg font-medium">Unleash your imagination with our magical collection!</p>
                            <div className="mt-8 w-16 h-16 rounded-full bg-white text-purple-900 flex items-center justify-center group-hover:scale-110 transition-all shadow-lg">
                                <ArrowRight size={28} />
                            </div>
                        </div>
                    </Link>
                    <Link to="/category/sports" className="group relative h-[500px] rounded-[3rem] overflow-hidden shadow-2xl">
                        <div className="absolute inset-0 bg-gradient-to-br from-red-900/90 to-orange-900/90 z-10 opacity-60 group-hover:opacity-40 transition-opacity"></div>
                        <img src="https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&q=80" alt="Sports" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />

                        {/* Decorative circles */}
                        <div className="absolute top-10 right-10 w-20 h-20 bg-white/20 rounded-full blur-xl group-hover:scale-150 transition-transform duration-700"></div>

                        <div className="absolute bottom-0 left-0 p-12 z-20">
                            <div className="bg-white/20 backdrop-blur-md px-5 py-2 rounded-full inline-block mb-6">
                                <span className="text-white text-xs font-black tracking-widest uppercase">Active</span>
                            </div>
                            <h3 className="text-6xl font-black text-white uppercase tracking-tighter mb-4 drop-shadow-md">Sports</h3>
                            <p className="text-white/90 max-w-xs text-lg font-medium">Get moving with gear for future champions!</p>
                            <div className="mt-8 w-16 h-16 rounded-full bg-white text-red-900 flex items-center justify-center group-hover:scale-110 transition-all shadow-lg">
                                <ArrowRight size={28} />
                            </div>
                        </div>
                    </Link>

                    <Link to="/category/cards" className="group relative h-[500px] rounded-[3rem] overflow-hidden shadow-2xl">
                        <div className="absolute inset-0 bg-gradient-to-br from-yellow-600/90 to-orange-600/90 z-10 opacity-60 group-hover:opacity-40 transition-opacity"></div>
                        <img src="https://images.unsplash.com/photo-1605218427368-35b0f996d2e6?q=80&w=2000&auto=format&fit=crop" alt="Cards" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />

                        {/* Decorative circles */}
                        <div className="absolute top-10 right-10 w-20 h-20 bg-white/20 rounded-full blur-xl group-hover:scale-150 transition-transform duration-700"></div>

                        <div className="absolute bottom-0 left-0 p-12 z-20">
                            <div className="bg-white/20 backdrop-blur-md px-5 py-2 rounded-full inline-block mb-6">
                                <span className="text-white text-xs font-black tracking-widest uppercase">Strategy</span>
                            </div>
                            <h3 className="text-6xl font-black text-white uppercase tracking-tighter mb-4 drop-shadow-md">Cards</h3>
                            <p className="text-white/90 max-w-xs text-lg font-medium">Challenge your friends with our card games!</p>
                            <div className="mt-8 w-16 h-16 rounded-full bg-white text-yellow-600 flex items-center justify-center group-hover:scale-110 transition-all shadow-lg">
                                <ArrowRight size={28} />
                            </div>
                        </div>
                    </Link>

                    <Link to="/category/gifts" className="group relative h-[500px] rounded-[3rem] overflow-hidden shadow-2xl">
                        <div className="absolute inset-0 bg-gradient-to-br from-pink-600/90 to-purple-600/90 z-10 opacity-60 group-hover:opacity-40 transition-opacity"></div>
                        <img src="https://images.unsplash.com/photo-1513885535751-8b9238bd345a?q=80&w=2070&auto=format&fit=crop" alt="Gifts" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />

                        {/* Decorative circles */}
                        <div className="absolute top-10 right-10 w-20 h-20 bg-white/20 rounded-full blur-xl group-hover:scale-150 transition-transform duration-700"></div>

                        <div className="absolute bottom-0 left-0 p-12 z-20">
                            <div className="bg-white/20 backdrop-blur-md px-5 py-2 rounded-full inline-block mb-6">
                                <span className="text-white text-xs font-black tracking-widest uppercase">Surprise</span>
                            </div>
                            <h3 className="text-6xl font-black text-white uppercase tracking-tighter mb-4 drop-shadow-md">Gifts</h3>
                            <p className="text-white/90 max-w-xs text-lg font-medium">Find the perfect present for any occasion!</p>
                            <div className="mt-8 w-16 h-16 rounded-full bg-white text-pink-600 flex items-center justify-center group-hover:scale-110 transition-all shadow-lg">
                                <ArrowRight size={28} />
                            </div>
                        </div>
                    </Link>
                </div>
            </section>

        </div>
    );
};

export default Home;
