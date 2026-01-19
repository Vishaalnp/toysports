import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useShop } from '../context/ShopContext';
import Button from '../components/ui/Button';

const Login = () => {
    const { login } = useShop();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [backendStatus, setBackendStatus] = useState('checking');
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        // Check backend connection on mount
        const checkBackend = async () => {
            try {
                const response = await fetch('/api/products', { method: 'HEAD' });
                setBackendStatus(response.ok ? 'connected' : 'error');
            } catch (err) {
                setBackendStatus('error');
            }
        };
        checkBackend();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        const result = await login(formData.email, formData.password);
        
        setLoading(false);
        
        if (result.success) {
            navigate('/');
        } else {
            setError(result.message || 'Login failed. Please try again.');
        }
    };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center pt-24 pb-12 px-4 selection:bg-candy-yellow selection:text-primary">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white/80 backdrop-blur-md rounded-[3rem] shadow-xl p-10 sm:p-16 w-full max-w-xl border-4 border-white relative overflow-hidden group/login"
            >
                {/* Backend Connection Status */}
                <div className="absolute top-6 right-6 z-20">
                    {backendStatus === 'checking' && (
                        <div className="flex items-center gap-2 px-4 py-2 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold shadow-sm">
                            <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
                            Checking...
                        </div>
                    )}
                    {backendStatus === 'connected' && (
                        <div className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-full text-xs font-bold shadow-sm">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            Connected
                        </div>
                    )}
                    {backendStatus === 'error' && (
                        <div className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-full text-xs font-bold shadow-sm">
                            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                            Server Error
                        </div>
                    )}
                </div>

                {/* Decorative Elements */}
                <div className="absolute top-0 left-0 w-full h-[6px] bg-gradient-candy animate-gradient opacity-100"></div>
                <div className="absolute -top-32 -right-32 w-80 h-80 bg-candy-blue/10 blur-[80px] rounded-full group-hover/login:scale-125 transition-transform duration-1000"></div>
                <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-candy-pink/10 blur-[80px] rounded-full group-hover/login:scale-125 transition-transform duration-1000"></div>

                <div className="text-center mb-12 relative z-10">
                    <div className="flex justify-center mb-8">
                        <div className="relative w-24 h-24 bg-white border-4 border-slate-50 rounded-full flex items-center justify-center overflow-hidden font-black text-4xl shadow-lg group/logo cursor-pointer hover:scale-110 transition-transform duration-500 hover:rotate-12">
                            <span className="relative z-10 text-candy-blue">TW</span>
                            <div className="absolute inset-0 bg-candy-yellow/20 group-hover/logo:opacity-100 transition-opacity duration-500"></div>
                        </div>
                    </div>
                    <div className="flex flex-col items-center gap-4 mb-4">
                        <span className="w-12 h-[6px] bg-candy-yellow rounded-full animate-pulse"></span>
                        <h1 className="text-5xl font-black text-primary mb-2 tracking-tight uppercase">Login<span className="text-candy-red">.</span></h1>
                    </div>
                    <p className="text-slate-500 font-bold text-sm tracking-widest uppercase">Enter your details</p>
                </div>

                {/* Error Message */}
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-2xl relative z-10"
                    >
                        <p className="text-red-700 text-sm font-bold text-center">{error}</p>
                    </motion.div>
                )}

                <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 mb-3 tracking-widest uppercase ml-1">Email</label>
                        <input
                            required
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            disabled={loading || backendStatus === 'error'}
                            className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-candy-blue focus:bg-white outline-none transition-all font-bold text-sm tracking-wide text-primary shadow-inner disabled:opacity-50 disabled:cursor-not-allowed"
                            placeholder="Enter your email..."
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 mb-3 tracking-widest uppercase ml-1">Password</label>
                        <div className="relative">
                            <input
                                required
                                type={showPassword ? "text" : "password"}
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                disabled={loading || backendStatus === 'error'}
                                className="w-full px-6 py-4 pr-14 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-candy-purple focus:bg-white outline-none transition-all font-bold text-sm tracking-wide text-primary shadow-inner disabled:opacity-50 disabled:cursor-not-allowed"
                                placeholder="Enter your password..."
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-candy-purple transition-colors p-1"
                            >
                                {showPassword ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                                    </svg>
                                ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                )}
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between px-1">
                        <label className="flex items-center gap-3 cursor-pointer group">
                            <input type="checkbox" className="w-5 h-5 rounded-lg bg-white border-2 border-slate-200 text-candy-blue focus:ring-candy-blue transition-all shadow-sm" />
                            <span className="text-[10px] text-slate-500 font-black tracking-widest uppercase group-hover:text-candy-blue transition-colors">Remember Me</span>
                        </label>
                        <a href="#" className="text-[10px] text-candy-red font-black tracking-widest uppercase hover:text-candy-red/80 transition-colors">Forgot Password?</a>
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading || backendStatus === 'error'}
                        className="w-full py-5 bg-candy-blue text-white rounded-2xl font-black text-sm tracking-widest uppercase hover:bg-candy-blue/90 transition-all shadow-lg hover:shadow-candy-blue/30 hover:-translate-y-1 transform active:scale-95 relative overflow-hidden group/btn disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                    >
                        <span className="relative z-10">
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Logging in...
                                </span>
                            ) : (
                                'Login'
                            )}
                        </span>
                    </button>
                </form>

                <div className="mt-12 text-center text-[10px] font-black tracking-widest text-slate-400 uppercase">
                    Don't have an account? <Link to="/signup" className="text-candy-blue hover:text-candy-purple transition-colors ml-2 font-black border-b-2 border-candy-blue/20 hover:border-candy-purple">Sign Up</Link>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
