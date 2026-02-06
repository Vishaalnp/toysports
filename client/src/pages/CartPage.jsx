import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trash2, ShoppingBag, ArrowLeft, Plus, Minus } from 'lucide-react';
import { useShop } from '../context/ShopContext';

const CartPage = () => {
    const { cart, removeFromCart, updateQuantity, getCartTotal } = useShop();
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-background pt-40 pb-32 selection:bg-candy-yellow selection:text-primary">
            <div className="container mx-auto px-6 max-w-6xl relative">
                {/* Playful Background Elements */}
                <div className="absolute top-0 -left-20 w-[600px] h-[600px] bg-candy-blue/10 blur-[100px] rounded-full pointer-events-none animate-float-slow"></div>
                <div className="absolute bottom-0 -right-20 w-[400px] h-[400px] bg-candy-pink/10 blur-[100px] rounded-full pointer-events-none animate-float-slower"></div>

                <div className="flex flex-col md:flex-row items-end justify-between mb-20 gap-8 relative z-10">
                    <div>
                        <div className="flex items-center gap-4 mb-4">
                            <span className="w-16 h-[6px] bg-candy-yellow rounded-full animate-pulse"></span>
                            <span className="text-candy-blue font-black tracking-widest text-sm uppercase">YOUR TREASURE CHEST</span>
                        </div>
                        <h1 className="text-6xl lg:text-8xl font-black text-primary tracking-tight uppercase">Fun Cart<span className="text-candy-red">.</span></h1>
                    </div>
                    <Link to="/" className="text-slate-500 hover:text-candy-blue font-bold text-sm tracking-widest flex items-center gap-4 transition-all group bg-white px-8 py-4 rounded-2xl border-2 border-transparent hover:border-candy-blue shadow-lg hover:shadow-candy-blue/20 hover:-translate-y-1">
                        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-2 transition-transform text-candy-blue" /> CONTINUE SHOPPING
                    </Link>
                </div>

                {cart.length === 0 ? (
                    <div className="text-center py-40 bg-white/80 backdrop-blur-md rounded-[3rem] shadow-xl border-4 border-white relative overflow-hidden group">
                        <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] -z-10"></div>
                        <div className="bg-candy-blue/10 w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-12 border-4 border-white shadow-lg rotate-12 group-hover:rotate-0 transition-transform duration-500">
                            <ShoppingBag className="w-14 h-14 text-candy-blue -rotate-12 group-hover:rotate-0 transition-transform duration-500" />
                        </div>
                        <h2 className="text-4xl font-black text-primary mb-6 tracking-tight uppercase">Your cart is empty!</h2>
                        <p className="text-slate-500 mb-12 max-w-sm mx-auto font-bold text-lg">Time to fill it with some awesome toys and games!</p>
                        <Link to="/">
                            <button className="bg-candy-blue text-white px-12 py-5 rounded-2xl font-black text-sm tracking-widest hover:bg-candy-blue/90 transition-all uppercase shadow-lg hover:shadow-candy-blue/30 hover:-translate-y-1 transform active:scale-95">
                                Start Exploring
                            </button>
                        </Link>
                    </div>
                ) : (
                    <div className="flex flex-col lg:flex-row gap-16 relative z-10">
                        {/* Cart Items */}
                        <div className="flex-grow space-y-8">
                            {cart.map((item, index) => {
                                // Create unique key using MongoDB _id or fallback id, plus color and index
                                const itemId = item._id || item.id || `temp-${index}`;
                                const itemKey = `cart-${itemId}-${item.selectedColor || 'default'}-${index}`;
                                return (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    key={itemKey}
                                    className="bg-white p-8 rounded-[2.5rem] shadow-lg border-2 border-transparent hover:border-candy-blue/30 flex flex-col sm:flex-row items-center gap-10 group hover:shadow-xl transition-all duration-300"
                                >
                                    <div className="w-36 h-36 bg-slate-50 rounded-3xl flex-shrink-0 flex items-center justify-center border-2 border-slate-100 overflow-hidden group-hover:scale-105 transition-transform duration-500">
                                        <img src={item.image} alt={item.name} className="w-28 h-28 object-contain drop-shadow-md group-hover:rotate-3 transition-transform duration-500" />
                                    </div>

                                    <div className="flex-grow text-center sm:text-left">
                                        <div className="flex items-center justify-center sm:justify-start gap-3 mb-2">
                                            <span className={`text-xs font-black tracking-widest uppercase px-3 py-1 rounded-full ${item.category === 'Toys' ? 'bg-candy-purple/10 text-candy-purple' : 'bg-candy-red/10 text-candy-red'}`}>{item.category}</span>
                                            <span className="text-[10px] font-black text-slate-400 tracking-widest uppercase">AWESOME TOY</span>
                                        </div>
                                        <h3 className="font-black text-3xl text-primary mb-3 tracking-tight">{item.name}</h3>
                                        <div className="flex items-center justify-center sm:justify-start gap-4 mb-4">
                                            {item.selectedColor && (
                                                <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-xl border border-slate-100">
                                                    <div className="w-4 h-4 rounded-full border border-slate-200" style={{ backgroundColor: item.selectedColor }}></div>
                                                    <span className="text-xs font-bold text-slate-500 uppercase">{item.selectedColor}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-center gap-6">
                                        <div className="font-black text-2xl text-candy-blue tracking-tight">₹{item.price}</div>
                                        {/* Quantity Controls */}
                                        <div className="flex items-center gap-4 bg-slate-50 rounded-2xl p-2 border border-slate-100">
                                            <button
                                                onClick={() => updateQuantity(item._id || item.id, item.selectedColor, item.quantity - 1)}
                                                className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border-2 border-slate-100 text-slate-400 hover:text-candy-red hover:border-candy-red transition-all disabled:opacity-50 disabled:hover:border-slate-100 disabled:hover:text-slate-400"
                                                disabled={item.quantity <= 1}
                                            >
                                                <Minus className="w-4 h-4" />
                                            </button>
                                            <input
                                                type="number"
                                                min="1"
                                                value={item.quantity}
                                                onChange={(e) => {
                                                    const value = e.target.value;
                                                    // Allow empty input temporarily
                                                    if (value === '') {
                                                        return;
                                                    }
                                                    const newQty = parseInt(value);
                                                    // Display whatever user types (20, 90, etc.)
                                                    if (!isNaN(newQty) && newQty >= 1) {
                                                        updateQuantity(item._id || item.id, item.selectedColor, newQty);
                                                    }
                                                }}
                                                onBlur={(e) => {
                                                    // On blur, ensure minimum value of 1
                                                    const value = parseInt(e.target.value);
                                                    if (isNaN(value) || value < 1) {
                                                        updateQuantity(item._id || item.id, item.selectedColor, 1);
                                                    }
                                                }}
                                                className="font-black text-primary w-14 text-center text-lg bg-transparent border-none outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                            />
                                            <button
                                                onClick={() => updateQuantity(item._id || item.id, item.selectedColor, item.quantity + 1)}
                                                className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border-2 border-slate-100 text-slate-400 hover:text-candy-green hover:border-candy-green transition-all"
                                            >
                                                <Plus className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => removeFromCart(item._id || item.id, item.selectedColor)}
                                        className="p-4 text-slate-300 hover:text-candy-red hover:bg-candy-red/10 rounded-2xl transition-all"
                                        title="Remove item"
                                    >
                                        <Trash2 className="w-6 h-6" />
                                    </button>
                                </motion.div>
                            )})}
                        </div>

                        {/* Order Summary */}
                        <div className="w-full lg:w-[400px]">
                            <div className="bg-white p-10 rounded-[3rem] shadow-xl border-4 border-slate-50 sticky top-40">
                                <h2 className="text-3xl font-black text-primary mb-8 tracking-tight uppercase">Total Fun<span className="text-candy-yellow">.</span></h2>
                                <div className="space-y-6 mb-10">
                                    <div className="flex justify-between text-slate-500 font-bold text-sm tracking-widest uppercase">
                                        <span>Subtotal</span>
                                        <span className="text-primary font-black">₹{getCartTotal().toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between text-slate-500 font-bold text-sm tracking-widest uppercase">
                                        <span>Shipping</span>
                                        <span className="text-candy-green font-black">FREE!</span>
                                    </div>
                                    <div className="border-t-2 border-slate-100 pt-6 flex justify-between items-end">
                                        <div>
                                            <span className="text-xs font-black text-slate-400 tracking-widest uppercase block mb-1">Total Price</span>
                                            <span className="text-4xl font-black text-candy-blue tracking-tight">₹{getCartTotal().toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => navigate('/checkout')}
                                    className="w-full py-6 bg-candy-yellow text-white rounded-2xl font-black text-sm tracking-widest uppercase hover:bg-candy-yellow/90 transition-all shadow-lg hover:shadow-candy-yellow/30 hover:-translate-y-1 transform active:scale-95 mb-6"
                                >
                                    Proceed to Checkout
                                </button>
                                <div className="flex justify-center items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-candy-green animate-pulse"></div>
                                    <p className="text-[10px] text-slate-400 font-black tracking-widest uppercase">100% Secure & Fun</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CartPage;
