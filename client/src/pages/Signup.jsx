import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useShop } from '../context/ShopContext';
import { AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react';

const Signup = () => {
    const { signup, showNotification } = useShop();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        password: '',
        confirmPassword: ''
    });
    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [backendStatus, setBackendStatus] = useState('checking');

    useEffect(() => {
        // Check backend connection on mount
        const checkBackend = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/products', { method: 'HEAD' });
                setBackendStatus(response.ok ? 'connected' : 'error');
            } catch (err) {
                setBackendStatus('error');
            }
        };
        checkBackend();
    }, []);

    const validateName = (name) => {
        // Check if name contains numbers
        if (/[0-9]/.test(name)) {
            return 'Please enter a valid name (letters only)';
        }
        // Check if name contains only letters and spaces
        if (name.trim() && !/^[a-zA-Z\s]+$/.test(name)) {
            return 'Name should only contain letters';
        }
        return null;
    };

    const validatePassword = (password) => {
        const errors = [];
        if (password.length < 6) {
            errors.push('At least 6 characters');
        }
        if (!/[A-Z]/.test(password)) {
            errors.push('One uppercase letter');
        }
        if (!/[a-z]/.test(password)) {
            errors.push('One lowercase letter');
        }
        if (!/[0-9]/.test(password)) {
            errors.push('One number');
        }
        if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
            errors.push('One special character');
        }
        return errors;
    };

    const validatePhone = (phone) => {
        const phoneRegex = /^[0-9]{10}$/;
        return phoneRegex.test(phone);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const newErrors = {};

        // Validate all fields
        if (!formData.name.trim()) {
            newErrors.name = 'Name is required';
        } else {
            const nameError = validateName(formData.name);
            if (nameError) {
                newErrors.name = nameError;
            }
        }
        
        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }

        if (formData.phone && !validatePhone(formData.phone)) {
            newErrors.phone = 'Phone must be 10 digits';
        }

        const passwordErrors = validatePassword(formData.password);
        if (passwordErrors.length > 0) {
            newErrors.password = passwordErrors.join(', ');
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = "Passwords don't match";
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setErrors({});
        setLoading(true);
        
        const result = await signup({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            address: formData.address,
            password: formData.password
        });
        
        setLoading(false);
        
        if (result.success) {
            navigate('/');
        } else {
            // Show error in the errors state
            setErrors({ submit: result.message || 'Signup failed. Please try again.' });
        }
    };

    const passwordStrength = () => {
        const errors = validatePassword(formData.password);
        if (!formData.password) return null;
        if (errors.length === 0) return 'strong';
        if (errors.length <= 2) return 'medium';
        return 'weak';
    };

    return (
        <div className="min-h-screen bg-mesh flex items-center justify-center pt-24 pb-12 px-4 selection:bg-spectra-cyan selection:text-primary">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-vibrant rounded-[4rem] shadow-2xl p-12 sm:p-20 w-full max-w-xl border border-white/50 relative overflow-hidden group/signup"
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
                <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-spectra animate-gradient opacity-40"></div>
                <div className="absolute -top-32 -left-32 w-80 h-80 bg-spectra-cyan/10 blur-[100px] rounded-full group-hover/signup:scale-125 transition-transform duration-1000"></div>
                <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-spectra-violet/10 blur-[100px] rounded-full group-hover/signup:scale-125 transition-transform duration-1000"></div>

                <div className="text-center mb-16 relative z-10">
                    
                    <div className="flex flex-col items-center gap-4 mb-4">
                        <span className="w-12 h-[3px] bg-gradient-spectra animate-gradient rounded-full"></span>
                        <h1 className="text-5xl font-black text-primary mb-2 tracking-tighter uppercase italic">Create Account<span className="text-gradient">.</span></h1>
                    </div>
                    <p className="text-slate-500 font-bold text-[10px] tracking-[0.4em] uppercase italic">Join us today</p>
                </div>

                {/* Error Message */}
                {errors.submit && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-2xl relative z-10"
                    >
                        <p className="text-red-700 text-sm font-bold text-center">{errors.submit}</p>
                    </motion.div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 mb-4 tracking-[0.3em] uppercase ml-1">Full Name *</label>
                        <input
                            required
                            type="text"
                            value={formData.name}
                            onChange={(e) => {
                                const newName = e.target.value;
                                setFormData({ ...formData, name: newName });
                                // Real-time validation
                                if (newName.trim()) {
                                    const nameError = validateName(newName);
                                    if (nameError) {
                                        setErrors({ ...errors, name: nameError });
                                    } else {
                                        const { name, ...rest } = errors;
                                        setErrors(rest);
                                    }
                                }
                            }}
                            disabled={loading || backendStatus === 'error'}
                            className={`w-full px-8 py-5 rounded-2xl bg-white/70 backdrop-blur-xl border ${errors.name ? 'border-red-500' : 'border-white'} focus:border-spectra-cyan focus:ring-4 focus:ring-spectra-cyan/5 ring-0 outline-none transition-all font-bold text-sm tracking-wide text-primary shadow-sm disabled:opacity-50 disabled:cursor-not-allowed`}
                            placeholder="Enter your full name..."
                        />
                        {errors.name && <p className="text-red-500 text-xs mt-2 ml-1">{errors.name}</p>}
                    </div>
                    
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 mb-4 tracking-[0.3em] uppercase ml-1">Email Address *</label>
                        <input
                            required
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            disabled={loading || backendStatus === 'error'}
                            className={`w-full px-8 py-5 rounded-2xl bg-white/70 backdrop-blur-xl border ${errors.email ? 'border-red-500' : 'border-white'} focus:border-spectra-cyan focus:ring-4 focus:ring-spectra-cyan/5 ring-0 outline-none transition-all font-bold text-sm tracking-wide text-primary shadow-sm disabled:opacity-50 disabled:cursor-not-allowed`}
                            placeholder="your.email@example.com"
                        />
                        {errors.email && <p className="text-red-500 text-xs mt-2 ml-1">{errors.email}</p>}
                    </div>

                    <div>
                        <label className="block text-[10px] font-black text-slate-400 mb-4 tracking-[0.3em] uppercase ml-1">Phone Number (Enter 10 digits)</label>
                        <input
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                            disabled={loading || backendStatus === 'error'}
                            className={`w-full px-8 py-5 rounded-2xl bg-white/70 backdrop-blur-xl border ${errors.phone ? 'border-red-500' : 'border-white'} focus:border-spectra-cyan focus:ring-4 focus:ring-spectra-cyan/5 ring-0 outline-none transition-all font-bold text-sm tracking-wide text-primary shadow-sm disabled:opacity-50 disabled:cursor-not-allowed`}
                            placeholder="Enter 10 digits (e.g., 1234567890)"
                            maxLength="10"
                        />
                        {errors.phone && <p className="text-red-500 text-xs mt-2 ml-1">{errors.phone}</p>}
                    </div>

                    <div>
                        <label className="block text-[10px] font-black text-slate-400 mb-4 tracking-[0.3em] uppercase ml-1">Address</label>
                        <textarea
                            value={formData.address}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            disabled={loading || backendStatus === 'error'}
                            className="w-full px-8 py-5 rounded-2xl bg-white/70 backdrop-blur-xl border border-white focus:border-spectra-cyan focus:ring-4 focus:ring-spectra-cyan/5 ring-0 outline-none transition-all font-bold text-sm tracking-wide text-primary shadow-sm resize-none disabled:opacity-50 disabled:cursor-not-allowed"
                            placeholder="Your address (optional)"
                            rows="2"
                        />
                    </div>

                    <div>
                        <label className="block text-[10px] font-black text-slate-400 mb-4 tracking-[0.3em] uppercase ml-1">Password *</label>
                        <div className="relative">
                            <input
                                required
                                type={showPassword ? "text" : "password"}
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                disabled={loading || backendStatus === 'error'}
                                className={`w-full px-8 py-5 rounded-2xl bg-white/70 backdrop-blur-xl border ${errors.password ? 'border-red-500' : 'border-white'} focus:border-spectra-violet focus:ring-4 focus:ring-spectra-violet/5 ring-0 outline-none transition-all font-bold text-sm tracking-wide text-primary shadow-sm pr-12 disabled:opacity-50 disabled:cursor-not-allowed`}
                                placeholder="Create a strong password..."
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                disabled={loading || backendStatus === 'error'}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors disabled:opacity-50"
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                        {formData.password && (
                            <div className="mt-3 space-y-2">
                                <div className="flex gap-2">
                                    <div className={`h-1 flex-1 rounded-full transition-all ${passwordStrength() === 'weak' ? 'bg-red-500' : passwordStrength() === 'medium' ? 'bg-yellow-500' : passwordStrength() === 'strong' ? 'bg-green-500' : 'bg-slate-200'}`}></div>
                                    <div className={`h-1 flex-1 rounded-full transition-all ${passwordStrength() === 'medium' || passwordStrength() === 'strong' ? passwordStrength() === 'medium' ? 'bg-yellow-500' : 'bg-green-500' : 'bg-slate-200'}`}></div>
                                    <div className={`h-1 flex-1 rounded-full transition-all ${passwordStrength() === 'strong' ? 'bg-green-500' : 'bg-slate-200'}`}></div>
                                </div>
                                <div className="flex flex-wrap gap-2 text-xs">
                                    {validatePassword(formData.password).map((err, idx) => (
                                        <span key={idx} className="flex items-center gap-1 text-red-500">
                                            <AlertCircle size={12} /> {err}
                                        </span>
                                    ))}
                                    {validatePassword(formData.password).length === 0 && (
                                        <span className="flex items-center gap-1 text-green-500">
                                            <CheckCircle size={12} /> Strong password!
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}
                        {errors.password && <p className="text-red-500 text-xs mt-2 ml-1">{errors.password}</p>}
                    </div>

                    <div>
                        <label className="block text-[10px] font-black text-slate-400 mb-4 tracking-[0.3em] uppercase ml-1">Confirm Password *</label>
                        <div className="relative">
                            <input
                                required
                                type={showConfirmPassword ? "text" : "password"}
                                value={formData.confirmPassword}
                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                disabled={loading || backendStatus === 'error'}
                                className={`w-full px-8 py-5 rounded-2xl bg-white/70 backdrop-blur-xl border ${errors.confirmPassword ? 'border-red-500' : 'border-white'} focus:border-spectra-violet focus:ring-4 focus:ring-spectra-violet/5 ring-0 outline-none transition-all font-bold text-sm tracking-wide text-primary shadow-sm pr-12 disabled:opacity-50 disabled:cursor-not-allowed`}
                                placeholder="Confirm your password..."
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                disabled={loading || backendStatus === 'error'}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors disabled:opacity-50"
                            >
                                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                        {errors.confirmPassword && <p className="text-red-500 text-xs mt-2 ml-1">{errors.confirmPassword}</p>}
                        {formData.confirmPassword && formData.password === formData.confirmPassword && (
                            <p className="text-green-500 text-xs mt-2 ml-1 flex items-center gap-1">
                                <CheckCircle size={12} /> Passwords match!
                            </p>
                        )}
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading || backendStatus === 'error'}
                        className="w-full py-6 bg-primary text-white rounded-[2rem] font-black text-xs tracking-[0.5em] uppercase hover:bg-slate-800 transition-all duration-500 shadow-2xl relative overflow-hidden group/btn glow-primary disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-primary"
                    >
                        <span className="relative z-10">
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Creating Account...
                                </span>
                            ) : (
                                'Create Account'
                            )}
                        </span>
                        {!loading && <div className="absolute inset-0 bg-gradient-spectra opacity-0 group-hover/btn:opacity-100 transition-opacity duration-500 animate-gradient"></div>}
                    </button>
                </form>

                <div className="mt-16 text-center text-[10px] font-black tracking-[0.3em] text-slate-500 uppercase italic">
                    Already have an account? <Link to="/login" className="text-spectra-cyan hover:text-spectra-violet transition-colors ml-2 font-black border-b border-spectra-cyan/30">Login</Link>
                </div>
            </motion.div>
        </div>
    );
};

export default Signup;
