const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    try {
        console.log('📥 Login attempt:', { email: req.body.email });
        
        // Check database connection
        if (mongoose.connection.readyState !== 1) {
            console.error('❌ Database not connected');
            return res.status(503).json({ message: 'Service temporarily unavailable. Please try again later.' });
        }
        
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            console.log('❌ Missing credentials');
            return res.status(400).json({ message: 'Please provide email and password' });
        }

        // Find user by email
        const user = await User.findOne({ email });
        console.log('🔍 User found:', user ? 'Yes' : 'No');

        if (!user) {
            console.log('❌ User not found for email:', email);
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Check password
        const isPasswordMatch = await user.matchPassword(password);
        console.log('🔐 Password match:', isPasswordMatch ? 'Yes' : 'No');

        if (!isPasswordMatch) {
            console.log('❌ Password mismatch for user:', email);
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Increment login count without triggering password hash
        await User.findByIdAndUpdate(user._id, {
            $inc: { loginCount: 1 },
            lastLogin: new Date()
        });

        const token = generateToken(user._id);
        console.log('✅ Login successful for:', user.email);

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            address: user.address,
            profileImage: user.profileImage,
            role: user.role,
            token: token,
        });
    } catch (error) {
        console.error('❌ Login error:', error);
        res.status(500).json({ message: 'Server error during login', error: error.message });
    }
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    try {
        console.log('📥 Registration attempt:', { email: req.body.email, name: req.body.name });
        
        // Check database connection
        if (mongoose.connection.readyState !== 1) {
            console.error('❌ Database not connected');
            return res.status(503).json({ message: 'Service temporarily unavailable. Please try again later.' });
        }
        
        const { name, email, password, phone, address, adminCode } = req.body;

        // Validate required fields
        if (!name || !email || !password) {
            console.log('❌ Missing required fields');
            return res.status(400).json({ message: 'Please provide name, email and password' });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            console.log('❌ Invalid email format:', email);
            return res.status(400).json({ message: 'Please provide a valid email address' });
        }

        // Validate password requirements
        if (password.length < 6) {
            console.log('❌ Password too short');
            return res.status(400).json({ message: 'Password must be at least 6 characters long' });
        }
        
        if (!/[A-Z]/.test(password)) {
            console.log('❌ Password missing uppercase');
            return res.status(400).json({ message: 'Password must contain at least one uppercase letter' });
        }
        
        if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
            console.log('❌ Password missing special character');
            return res.status(400).json({ message: 'Password must contain at least one special character' });
        }

        // Check if user already exists
        const userExists = await User.findOne({ email });
        console.log('🔍 User exists check:', userExists ? 'Yes' : 'No');

        if (userExists) {
            console.log('❌ User already exists:', email);
            return res.status(400).json({ message: 'User already exists with this email' });
        }

        // Determine role
        let role = 'user';
        if (adminCode === 'admin123') {
            role = 'admin';
            console.log('🔑 Admin code validated - creating admin user');
        }

        // Create user
        console.log('📝 Creating new user...');
        const user = await User.create({
            name,
            email,
            password, // Will be hashed by pre-save hook
            phone: phone || '',
            address: address || '',
            profileImage: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&size=200`,
            role
        });

        console.log('✅ User created successfully:', user.email);

        const token = generateToken(user._id);

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            address: user.address,
            profileImage: user.profileImage,
            role: user.role,
            token: token,
        });
    } catch (error) {
        console.error('❌ Registration error:', error);
        
        // Handle MongoDB duplicate key error
        if (error.code === 11000) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }
        
        res.status(500).json({ 
            message: error.message || 'Server error during registration',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
    try {
        console.log('📥 Profile update attempt for user:', req.user._id);
        
        const user = await User.findById(req.user._id);

        if (!user) {
            console.log('❌ User not found:', req.user._id);
            return res.status(404).json({ message: 'User not found' });
        }

        // Update fields
        user.name = req.body.name || user.name;
        user.email = req.body.email || user.email;
        user.phone = req.body.phone || user.phone;
        user.address = req.body.address || user.address;
        user.profileImage = req.body.profileImage || user.profileImage;
        
        // Update password if provided
        if (req.body.password) {
            console.log('🔐 Updating password...');
            
            if (req.body.password.length < 6) {
                return res.status(400).json({ message: 'Password must be at least 6 characters long' });
            }
            
            if (!/[A-Z]/.test(req.body.password)) {
                return res.status(400).json({ message: 'Password must contain at least one uppercase letter' });
            }
            
            if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(req.body.password)) {
                return res.status(400).json({ message: 'Password must contain at least one special character' });
            }
            
            user.password = req.body.password; // Will be hashed by pre-save hook
        }

        const updatedUser = await user.save();
        console.log('✅ Profile updated successfully for:', updatedUser.email);

        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            phone: updatedUser.phone,
            address: updatedUser.address,
            profileImage: updatedUser.profileImage,
            role: updatedUser.role,
            token: generateToken(updatedUser._id),
        });
    } catch (error) {
        console.error('❌ Profile update error:', error);
        res.status(500).json({ 
            message: 'Server error during profile update',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        res.json({
            _id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            phone: req.user.phone,
            address: req.user.address,
            profileImage: req.user.profileImage,
            role: req.user.role,
        });
    } catch (error) {
        console.error('❌ Get profile error:', error);
        res.status(500).json({ message: 'Server error getting profile' });
    }
};

module.exports = { loginUser, registerUser, updateProfile, getProfile };
