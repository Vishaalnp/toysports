import React, { useState, useEffect, useRef } from 'react';
import { User, Package, Heart, Settings, LogOut, Shield, Edit2, Camera, Mail, Phone, MapPin, Calendar, Upload, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { motion, AnimatePresence } from 'framer-motion';

const Dashboard = () => {
    const { currentUser, logout, wishlist, orders, updateProfile } = useShop();
    const navigate = useNavigate();
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [profileData, setProfileData] = useState({
        name: currentUser?.name || '',
        email: currentUser?.email || '',
        phone: currentUser?.phone || '',
        address: currentUser?.address || '',
        profileImage: currentUser?.profileImage || ''
    });
    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);

    // Update profileData when currentUser changes
    useEffect(() => {
        if (currentUser) {
            setProfileData({
                name: currentUser.name || '',
                email: currentUser.email || '',
                phone: currentUser.phone || '',
                address: currentUser.address || '',
                profileImage: currentUser.profileImage || ''
            });
        }
    }, [currentUser]);

    // Use currentUser if available, otherwise fallback
    const user = currentUser || {
        name: "Guest User",
        email: "guest@example.com",
        joined: "December 2025",
        role: "user",
        profileImage: "https://ui-avatars.com/api/?name=Guest+User&background=random&size=200"
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                alert('Please select an image file');
                return;
            }
            // Validate file size (5MB max)
            if (file.size > 5 * 1024 * 1024) {
                alert('Image size must be less than 5MB');
                return;
            }
            
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
                setProfileData({ ...profileData, profileImage: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveImage = () => {
        setImagePreview(null);
        setProfileData({ 
            ...profileData, 
            profileImage: `https://ui-avatars.com/api/?name=${encodeURIComponent(profileData.name || 'User')}&background=random&size=200`
        });
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSaveProfile = async () => {
        const result = await updateProfile(profileData);
        if (result.success) {
            setIsEditingProfile(false);
            setImagePreview(null);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    };

    const stats = [
        { label: 'Orders', value: orders.length.toString(), icon: Package },
        { label: 'Wishlist', value: wishlist.length.toString(), icon: Heart },
    ];

    return (
        <div className="pt-40 pb-32 min-h-screen bg-mesh selection:bg-spectra-cyan selection:text-primary">
            <div className="container mx-auto px-6 max-w-6xl relative">
                {/* Background Glows */}
                <div className="absolute top-0 -left-40 w-[800px] h-[800px] bg-spectra-cyan/5 blur-[180px] rounded-full pointer-events-none"></div>
                <div className="absolute bottom-0 -right-40 w-[600px] h-[600px] bg-spectra-rose/5 blur-[150px] rounded-full pointer-events-none"></div>

                <div className="max-w-6xl mx-auto relative z-10">

                    {/* Welcome Section */}
                    <div className="glass-vibrant rounded-[4rem] p-12 lg:p-16 shadow-2xl mb-16 flex flex-col md:flex-row items-center gap-12 group hover:shadow-spectra-cyan/20 transition-all duration-700 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-spectra-cyan/5 blur-[120px] rounded-full -mr-64 -mt-64 group-hover:scale-110 transition-transform duration-1000"></div>
                        <div className="absolute inset-0 bg-gradient-spectra opacity-[0.03] animate-gradient"></div>

                        <div className="relative group/avatar">
                            <div className="w-32 h-32 rounded-[2.5rem] overflow-hidden shadow-2xl group-hover:scale-110 transition-transform duration-700 relative z-10 glow-accent border-4 border-white">
                                <img 
                                    src={user.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random&size=200`} 
                                    alt={user.name}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random&size=200`;
                                    }}
                                    loading="lazy"
                                />
                            </div>
                            <button 
                                onClick={() => setIsEditingProfile(true)}
                                className="absolute -bottom-2 -right-2 w-12 h-12 bg-spectra-cyan text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform z-20"
                            >
                                <Camera size={20} />
                            </button>
                        </div>

                        <div className="text-center md:text-left flex-1 relative z-10">
                            <div className="flex items-center justify-center md:justify-start gap-4 mb-4">
                                <span className="w-12 h-[3px] bg-gradient-spectra animate-gradient rounded-full"></span>
                                <span className="text-spectra-cyan font-black tracking-[0.4em] text-[10px] uppercase">
                                    {user.role === 'admin' ? '👑 Admin Account' : '✓ Verified Member'}
                                </span>
                            </div>
                            <h1 className="text-5xl lg:text-7xl font-black text-primary mb-3 tracking-tighter uppercase italic leading-[0.9]">
                                {user.name}<span className="text-gradient">.</span>
                            </h1>
                            <div className="space-y-2 text-slate-500 font-bold text-sm">
                                <p className="flex items-center gap-2 justify-center md:justify-start">
                                    <Mail size={16} className="text-spectra-cyan" />
                                    {user.email}
                                </p>
                                {user.phone && (
                                    <p className="flex items-center gap-2 justify-center md:justify-start">
                                        <Phone size={16} className="text-spectra-violet" />
                                        {user.phone}
                                    </p>
                                )}
                                {user.address && (
                                    <p className="flex items-center gap-2 justify-center md:justify-start">
                                        <MapPin size={16} className="text-spectra-rose" />
                                        {user.address}
                                    </p>
                                )}
                                <p className="flex items-center gap-2 justify-center md:justify-start opacity-70">
                                    <Calendar size={16} />
                                    Member Since {formatDate(user.createdAt) || 'December 2025'}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col gap-4 relative z-10">
                            <button 
                                onClick={() => setIsEditingProfile(true)}
                                className="flex items-center gap-3 px-8 py-5 rounded-2xl bg-white border border-slate-100 text-spectra-cyan hover:bg-spectra-cyan hover:text-white hover:border-transparent transition-all text-[10px] font-black tracking-[0.3em] uppercase shadow-lg"
                            >
                                <Edit2 size={18} />
                                EDIT PROFILE
                            </button>
                            {user.role === 'admin' && (
                                <Link to="/admin" className="flex items-center gap-3 px-8 py-5 rounded-2xl bg-primary text-white hover:bg-slate-800 transition-all text-[10px] font-black tracking-[0.3em] uppercase shadow-lg">
                                    <Shield size={18} />
                                    ADMIN PANEL
                                </Link>
                            )}
                            <button onClick={handleLogout} className="flex items-center gap-3 px-8 py-5 rounded-2xl bg-white border border-slate-100 text-spectra-rose hover:bg-spectra-rose hover:text-white hover:border-transparent transition-all text-[10px] font-black tracking-[0.3em] uppercase shadow-lg">
                                <LogOut size={18} />
                                LOG OUT
                            </button>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
                        {stats.map((stat, index) => (
                            <div key={index} className="glass-vibrant p-10 rounded-[3rem] shadow-xl flex items-center gap-8 hover:scale-[1.05] transition-all duration-500 group relative overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-spectra opacity-[0.02] group-hover:opacity-[0.05] transition-opacity animate-gradient"></div>
                                <div className={`w-20 h-20 rounded-[1.5rem] bg-white border border-slate-100 flex items-center justify-center ${index === 0 ? 'text-spectra-violet glow-primary' : 'text-spectra-rose glow-magenta'} group-hover:scale-110 transition-transform duration-700 relative shadow-lg`}>
                                    <stat.icon size={32} className="relative z-10" />
                                </div>
                                <div className="flex-1 relative z-10">
                                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] mb-2">Total {stat.label}</p>
                                    <p className="text-5xl font-black text-primary tracking-tighter italic">{stat.value}</p>
                                </div>
                            </div>
                        ))}
                        <div className="bg-slate-900 p-10 rounded-[3rem] border border-white/5 shadow-2xl relative overflow-hidden flex flex-col justify-center group glow-accent">
                            <div className="absolute inset-0 bg-gradient-spectra opacity-20 animate-gradient"></div>
                            <div className="absolute top-0 right-0 p-8 opacity-10 italic font-black text-8xl text-white select-none group-hover:scale-125 transition-transform duration-1000">ELITE</div>
                            <p className="text-spectra-cyan text-[10px] font-black uppercase tracking-[0.4em] mb-2 relative z-10">Account Level</p>
                            <p className="text-5xl font-black text-white tracking-tighter relative z-10 italic uppercase">Premium Member</p>
                            <div className="absolute bottom-0 left-0 w-full h-1.5 bg-gradient-spectra animate-gradient"></div>
                        </div>
                    </div>

                    {/* Content Section */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 text-zinc-400">
                        {/* Recent Activity */}
                        <div className="glass-vibrant p-12 rounded-[4rem] shadow-xl relative overflow-hidden group/activity">
                            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-spectra animate-gradient opacity-20"></div>
                            <h2 className="text-3xl font-black text-primary mb-10 flex items-center gap-5 tracking-tighter uppercase italic">
                                <Package size={26} className="text-spectra-violet" />
                                Order History
                            </h2>
                            <div className="text-center py-20 bg-white/50 backdrop-blur-sm rounded-[3rem] border border-slate-100 relative overflow-hidden group-hover/activity:border-spectra-violet/30 transition-colors">
                                <div className="absolute inset-0 bg-gradient-spectra opacity-0 group-hover/activity:opacity-5 transition-opacity duration-1000 animate-gradient"></div>
                                <Package size={64} className="mx-auto mb-8 opacity-10 text-spectra-violet animate-pulse" />
                                <p className="font-black text-[11px] tracking-[0.4em] uppercase text-slate-500 italic">No recent orders found.</p>
                                <Link to="/" className="text-spectra-violet font-black text-[11px] tracking-[0.4em] uppercase mt-8 inline-block hover:text-primary transition-all border-b-2 border-spectra-violet/30 hover:border-spectra-violet animate-pulse">Start Shopping</Link>
                            </div>
                        </div>

                        {/* Wishlist Preview */}
                        <div className="glass-vibrant p-12 rounded-[4rem] shadow-xl relative overflow-hidden group/targets">
                            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-spectra animate-gradient opacity-20"></div>
                            <h2 className="text-3xl font-black text-primary mb-10 flex items-center gap-5 tracking-tighter uppercase italic">
                                <Heart size={26} className="text-spectra-rose" />
                                Your Wishlist
                            </h2>
                            <div className="text-center py-20 bg-white/50 backdrop-blur-sm rounded-[3rem] border border-slate-100 relative overflow-hidden group-hover/targets:border-spectra-rose/30 transition-colors">
                                <div className="absolute inset-0 bg-gradient-spectra opacity-0 group-hover/targets:opacity-5 transition-opacity duration-1000 animate-gradient"></div>
                                <Heart size={64} className="mx-auto mb-8 opacity-10 text-spectra-rose animate-pulse" />
                                <p className="font-black text-[11px] tracking-[0.4em] uppercase text-slate-500 italic">Your wishlist is currently empty.</p>
                                <Link to="/category/toys" className="text-spectra-rose font-black text-[11px] tracking-[0.4em] uppercase mt-8 inline-block hover:text-primary transition-all border-b-2 border-spectra-rose/30 hover:border-spectra-rose animate-pulse">Explore Products</Link>
                            </div>
                        </div>
                    </div>

                    {/* Edit Profile Modal */}
                    <AnimatePresence>
                        {isEditingProfile && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                                onClick={() => setIsEditingProfile(false)}
                            >
                                <motion.div
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.9, opacity: 0 }}
                                    onClick={(e) => e.stopPropagation()}
                                    className="glass-vibrant rounded-[3rem] p-12 w-full max-w-2xl shadow-2xl relative overflow-hidden"
                                >
                                    <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-spectra animate-gradient"></div>
                                    
                                    <h2 className="text-4xl font-black text-primary mb-8 tracking-tighter uppercase italic">
                                        Edit Profile<span className="text-gradient">.</span>
                                    </h2>

                                    <div className="space-y-6">
                                        {/* Profile Picture Upload */}
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 mb-3 tracking-[0.3em] uppercase">Profile Picture</label>
                                            <div className="flex items-center gap-6">
                                                <div className="relative group">
                                                    <div className="w-24 h-24 rounded-2xl overflow-hidden shadow-lg border-4 border-white">
                                                        <img 
                                                            src={imagePreview || profileData.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(profileData.name || 'User')}&background=random&size=200`}
                                                            alt="Profile Preview"
                                                            className="w-full h-full object-cover"
                                                        />
                                                    </div>
                                                    {imagePreview && (
                                                        <button
                                                            type="button"
                                                            onClick={handleRemoveImage}
                                                            className="absolute -top-2 -right-2 w-8 h-8 bg-spectra-rose text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform z-10"
                                                        >
                                                            <X size={16} />
                                                        </button>
                                                    )}
                                                </div>
                                                <div className="flex-1">
                                                    <input
                                                        ref={fileInputRef}
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={handleImageUpload}
                                                        className="hidden"
                                                        id="profile-image-upload"
                                                    />
                                                    <label
                                                        htmlFor="profile-image-upload"
                                                        className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-xl font-bold text-xs text-slate-600 hover:bg-slate-50 hover:border-spectra-cyan transition-all cursor-pointer"
                                                    >
                                                        <Upload size={16} className="text-spectra-cyan" />
                                                        Upload New Photo
                                                    </label>
                                                    <p className="text-xs text-slate-400 mt-2 font-medium">JPG, PNG or GIF (max 5MB)</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 mb-3 tracking-[0.3em] uppercase">Full Name</label>
                                            <input
                                                type="text"
                                                value={profileData.name}
                                                onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                                className="w-full px-6 py-4 rounded-2xl bg-white/70 border border-slate-200 focus:border-spectra-cyan focus:ring-4 focus:ring-spectra-cyan/5 outline-none transition-all font-bold text-sm"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 mb-3 tracking-[0.3em] uppercase">Email</label>
                                            <input
                                                type="email"
                                                value={profileData.email}
                                                onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                                                className="w-full px-6 py-4 rounded-2xl bg-white/70 border border-slate-200 focus:border-spectra-cyan focus:ring-4 focus:ring-spectra-cyan/5 outline-none transition-all font-bold text-sm"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 mb-3 tracking-[0.3em] uppercase">Phone</label>
                                            <input
                                                type="tel"
                                                value={profileData.phone}
                                                onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                                                className="w-full px-6 py-4 rounded-2xl bg-white/70 border border-slate-200 focus:border-spectra-cyan focus:ring-4 focus:ring-spectra-cyan/5 outline-none transition-all font-bold text-sm"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 mb-3 tracking-[0.3em] uppercase">Address</label>
                                            <textarea
                                                value={profileData.address}
                                                onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                                                rows="3"
                                                className="w-full px-6 py-4 rounded-2xl bg-white/70 border border-slate-200 focus:border-spectra-cyan focus:ring-4 focus:ring-spectra-cyan/5 outline-none transition-all font-bold text-sm resize-none"
                                            />
                                        </div>

                                        <div className="flex gap-4 pt-4">
                                            <button
                                                onClick={handleSaveProfile}
                                                className="flex-1 py-4 bg-spectra-cyan text-white rounded-2xl font-black text-xs tracking-[0.3em] uppercase hover:bg-spectra-cyan/80 transition-all shadow-lg"
                                            >
                                                Save Changes
                                            </button>
                                            <button
                                                onClick={() => setIsEditingProfile(false)}
                                                className="flex-1 py-4 bg-white border border-slate-200 text-slate-600 rounded-2xl font-black text-xs tracking-[0.3em] uppercase hover:bg-slate-50 transition-all"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
