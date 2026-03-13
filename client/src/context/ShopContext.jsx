import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { PRODUCTS as initialMockProducts } from '../data/mockProducts';
import api, { startHealthMonitoring, getBackendHealth } from '../utils/api';

const ShopContext = createContext();

export const useShop = () => useContext(ShopContext);

export const ShopProvider = ({ children }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lastSynced, setLastSynced] = useState(new Date());
    const [backendStatus, setBackendStatus] = useState('checking'); // 'checking', 'connected', 'error'

    // Global deduplication utility
    const deduplicateProducts = (productArray) => {
        const seen = new Set();
        return productArray.filter(product => {
            const id = product._id || product.id;
            if (!id || seen.has(String(id))) {
                return false;
            }
            seen.add(String(id));
            return true;
        });
    };

    const [orders, setOrders] = useState(() => {
        const saved = localStorage.getItem('orders');
        if (saved) return JSON.parse(saved);

        // Generate mock order history for the graph
        return Array.from({ length: 12 }, (_, i) => ({
            id: `ORD-${Date.now()}-${i}`,
            date: new Date(2025, i, Math.floor(Math.random() * 28) + 1).toISOString(),
            amount: Math.floor(Math.random() * 5000) + 1000,
            status: 'Delivered',
            items: Math.floor(Math.random() * 5) + 1
        }));
    });

    const [users, setUsers] = useState([]); // Not used for auth anymore, but kept for admin dashboard if needed
    const [adminStats, setAdminStats] = useState(null);
    const [isAuthChecked, setIsAuthChecked] = useState(true); // Auth is checked immediately from localStorage

    const [currentUser, setCurrentUser] = useState(() => {
        const saved = localStorage.getItem('currentUser');
        return saved ? JSON.parse(saved) : null;
    });

    const [token, setToken] = useState(() => localStorage.getItem('token'));

    const [cart, setCart] = useState(() => {
        // Load user-specific cart if user is logged in
        const currentUserData = localStorage.getItem('currentUser');
        const userData = currentUserData ? JSON.parse(currentUserData) : null;
        const userId = userData?._id || userData?.id;
        
        if (userId) {
            const saved = localStorage.getItem(`cart_${userId}`);
            return saved ? JSON.parse(saved) : [];
        }
        
        const saved = localStorage.getItem('cart');
        return saved ? JSON.parse(saved) : [];
    });

    const [wishlist, setWishlist] = useState(() => {
        // Load user-specific wishlist if user is logged in
        const currentUserData = localStorage.getItem('currentUser');
        const userData = currentUserData ? JSON.parse(currentUserData) : null;
        const userId = userData?._id || userData?.id;
        
        if (userId) {
            const saved = localStorage.getItem(`wishlist_${userId}`);
            return saved ? JSON.parse(saved) : [];
        }
        
        const saved = localStorage.getItem('wishlist');
        return saved ? JSON.parse(saved) : [];
    });

    // Fetch Products from Backend
    useEffect(() => {
        let isMounted = true;
        
        // Start backend health monitoring
        startHealthMonitoring();
        
        const fetchProducts = async () => {
            if (!isMounted) return;
            
            try {
                console.log('📦 Fetching products from backend...');
                const response = await api.get('/api/products');
                
                if (!isMounted) return;
                
                if (response.success && Array.isArray(response.data)) {
                    const uniqueProducts = deduplicateProducts(response.data);
                    
                    if (uniqueProducts.length === 0) {
                        console.log('⚠️  No products in database, using mock data');
                        loadMockProducts();
                    } else {
                        setProducts(uniqueProducts);
                        setBackendStatus('connected');
                        console.log(`✅ Loaded ${uniqueProducts.length} products from backend`);
                    }
                    setLastSynced(new Date());
                } else if (response.isNetworkError) {
                    console.warn('⚠️  Backend unavailable, using mock data');
                    setBackendStatus('error');
                    if (products.length === 0) loadMockProducts();
                } else {
                    throw new Error(response.error || 'Failed to fetch products');
                }
            } catch (error) {
                console.error('❌ Error fetching products:', error);
                setBackendStatus('error');
                if (isMounted && products.length === 0) {
                    loadMockProducts();
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };
        
        const loadMockProducts = () => {
            const all = [
                ...initialMockProducts.trending,
                ...initialMockProducts.toys,
                ...initialMockProducts.sports,
                ...(initialMockProducts.cards || []),
                ...(initialMockProducts.gifts || [])
            ];
            const mockWithIds = all.map((p, idx) => ({ 
                ...p, 
                id: p.id || `mock-${idx}`,
                stock: Math.floor(Math.random() * 50) + 5 
            }));
            setProducts(deduplicateProducts(mockWithIds));
        };

        // Initial fetch
        fetchProducts();

        // Polling for real-time updates - reduced from 10s to 30s to minimize API calls
        const interval = setInterval(fetchProducts, 30000);
        
        return () => {
            isMounted = false;
            clearInterval(interval);
        };
    }, []); // Empty dependency array - only run on mount

    useEffect(() => {
        localStorage.setItem('orders', JSON.stringify(orders));
    }, [orders]);

    useEffect(() => {
        // Save cart with user-specific key if logged in
        if (currentUser) {
            const userId = currentUser._id || currentUser.id;
            localStorage.setItem(`cart_${userId}`, JSON.stringify(cart));
        } else {
            localStorage.setItem('cart', JSON.stringify(cart));
        }
    }, [cart, currentUser]);

    useEffect(() => {
        // Save wishlist with user-specific key if logged in
        if (currentUser) {
            const userId = currentUser._id || currentUser.id;
            localStorage.setItem(`wishlist_${userId}`, JSON.stringify(wishlist));
        } else {
            localStorage.setItem('wishlist', JSON.stringify(wishlist));
        }
    }, [wishlist, currentUser]);

    useEffect(() => {
        if (currentUser) {
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        } else {
            localStorage.removeItem('currentUser');
        }
    }, [currentUser]);

    useEffect(() => {
        if (token) {
            localStorage.setItem('token', token);
        } else {
            localStorage.removeItem('token');
        }
    }, [token]);

    // Notification State
    const [notification, setNotification] = useState(null);

    const showNotification = (message, type = 'success') => {
        setNotification({ message, type, id: Date.now() });
        setTimeout(() => setNotification(null), 3000);
    };

    // Product CRUD Functions
    const addProduct = async (newProduct) => {
        try {
            const response = await api.post('/api/products', newProduct);

            if (response.success) {
                const data = response.data;
                setProducts(prev => deduplicateProducts([data, ...prev]));
                showNotification(`Product "${data.name}" added successfully!`);
                return data;
            } else {
                throw new Error(response.error || 'Failed to add product');
            }
        } catch (error) {
            console.error('Add product error:', error);
            showNotification(error.message || 'Error adding product', 'error');
            // Fallback for demo if backend fails
            const productWithId = { ...newProduct, id: Date.now(), _id: `local-${Date.now()}` };
            setProducts(prev => deduplicateProducts([productWithId, ...prev]));
            showNotification(`Product "${newProduct.name}" added (Local Mode)!`, 'warning');
            return productWithId;
        }
    };

    const updateProduct = async (updatedProduct) => {
        try {
            const productId = updatedProduct.id || updatedProduct._id;
            const response = await api.put(`/api/products/${productId}`, updatedProduct);

            if (response.success) {
                const data = response.data;
                setProducts(prev => deduplicateProducts(
                    prev.map(p => {
                        const currentId = p._id || p.id;
                        const dataId = data._id || data.id;
                        return currentId === dataId ? data : p;
                    })
                ));
                showNotification(`Product "${data.name}" updated!`);
            } else {
                throw new Error(response.error || 'Failed to update product');
            }
        } catch (error) {
            console.error(error);
            setProducts(prev => deduplicateProducts(
                prev.map(p => {
                    const currentId = p._id || p.id;
                    const updateId = updatedProduct._id || updatedProduct.id;
                    return currentId === updateId ? updatedProduct : p;
                })
            ));
            showNotification(`Product "${updatedProduct.name}" updated (Local Mode)!`);
        }
    };

    const deleteProduct = async (productId) => {
        try {
            const response = await api.delete(`/api/products/${productId}`);

            if (response.success) {
                setProducts(prev => prev.filter(p => {
                    const currentId = p._id || p.id;
                    return currentId !== productId;
                }));
                showNotification(`Product removed.`);
            } else {
                throw new Error(response.error || 'Failed to delete product');
            }
        } catch (error) {
            console.error('Delete product error:', error);
            // Fallback: still remove from local state
            setProducts(prev => prev.filter(p => {
                const currentId = p._id || p.id;
                return currentId !== productId;
            }));
            showNotification(error.message || 'Product removed (Local Mode).', 'warning');
        }
    };

    // Cart Functions
    const addToCart = (product, quantity = 1, color = null) => {
        setCart(prev => {
            const productId = product._id || product.id;
            const existing = prev.find(item => {
                const itemId = item._id || item.id;
                return itemId === productId && item.selectedColor === color;
            });
            
            if (existing) {
                return prev.map(item => {
                    const itemId = item._id || item.id;
                    return (itemId === productId && item.selectedColor === color)
                        ? { ...item, quantity: item.quantity + quantity }
                        : item;
                });
            }
            
            // Normalize product structure for cart
            const cartItem = {
                ...product,
                // Ensure we have both id and _id for consistency
                id: product.id || product._id,
                _id: product._id || product.id,
                quantity,
                selectedColor: color
            };
            
            return [...prev, cartItem];
        });
        showNotification(`Added ${product.name} to cart!`);
    };

    const removeFromCart = (itemId, color) => {
        setCart(prev => prev.filter(item => {
            const currentId = item._id || item.id;
            return !(currentId === itemId && item.selectedColor === color);
        }));
    };

    const updateQuantity = (itemId, color, newQuantity) => {
        if (newQuantity < 1) return;
        setCart(prev => prev.map(item => {
            const currentId = item._id || item.id;
            return (currentId === itemId && item.selectedColor === color)
                ? { ...item, quantity: newQuantity }
                : item;
        }));
    };

    const getCartTotal = () => {
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    };

    const getCartCount = () => {
        return cart.reduce((count, item) => count + item.quantity, 0);
    };

    // Wishlist Functions
    const toggleWishlist = (product) => {
        setWishlist(prev => {
            const productId = product.id || product._id;
            const exists = prev.find(p => (p.id === productId || p._id === productId));
            if (exists) {
                return prev.filter(p => (p.id !== productId && p._id !== productId));
            }
            return [...prev, product];
        });
    };

    const isInWishlist = (productId) => {
        return wishlist.some(p => (p.id === productId || p._id === productId));
    };

    // Authentication Functions
    const login = useCallback(async (email, password) => {
        try {
            console.log('🔐 Attempting login for:', email);
            
            const response = await api.post('/api/auth/login', { email, password });

            if (response.success) {
                const data = response.data;
                
                // Save to state
                setCurrentUser(data);
                setToken(data.token);
                
                // Save to localStorage for persistence
                localStorage.setItem('token', data.token);
                localStorage.setItem('currentUser', JSON.stringify(data));
                
                console.log('✅ Login successful, data saved to localStorage');
                showNotification(`Welcome back, ${data.name}!`);
                setBackendStatus('connected');
                return { success: true, user: data };
            } else {
                console.error('❌ Login failed:', response.error);
                showNotification(response.error || "Invalid email or password.", "error");
                
                if (response.isNetworkError) {
                    setBackendStatus('error');
                }
                
                return { success: false, message: response.error };
            }
        } catch (error) {
            console.error("❌ Login error:", error);
            showNotification("Server connection failed.", "error");
            setBackendStatus('error');
            return { success: false, message: "Server error" };
        }
    }, []);

    const logout = () => {
        console.log('🚪 Logging out user');
        setCurrentUser(null);
        setToken(null);
        
        // Clear localStorage
        localStorage.removeItem('token');
        localStorage.removeItem('currentUser');
        
        console.log('✅ Logout complete, localStorage cleared');
        showNotification("Logged out successfully.");
    };

    const updateProfile = async (profileData) => {
        try {
            const response = await api.put('/api/auth/profile', profileData);

            if (response.success) {
                const data = response.data;
                setCurrentUser(data);
                setToken(data.token);
                localStorage.setItem('token', data.token);
                localStorage.setItem('currentUser', JSON.stringify(data));
                showNotification('Profile updated successfully!');
                return { success: true, user: data };
            } else {
                showNotification(response.error || 'Failed to update profile');
                return { success: false, message: response.error };
            }
        } catch (error) {
            console.error('Profile update error:', error);
            showNotification('Error updating profile');
            return { success: false, message: error.message };
        }
    };

    const signup = useCallback(async (userData) => {
        try {
            console.log('📝 Attempting signup for:', userData.email);
            
            const response = await api.post('/api/auth/register', userData);

            if (response.success) {
                const data = response.data;
                
                // Save to state
                setCurrentUser(data);
                setToken(data.token);
                
                // Save to localStorage for persistence
                localStorage.setItem('token', data.token);
                localStorage.setItem('currentUser', JSON.stringify(data));
                
                console.log('✅ Signup successful, data saved to localStorage');
                showNotification(`Welcome to ToySports, ${data.name}!`);
                setBackendStatus('connected');
                return { success: true, user: data };
            } else {
                console.log('❌ Signup failed:', response.error);
                showNotification(response.error || "Signup failed.", "error");
                
                if (response.isNetworkError) {
                    setBackendStatus('error');
                }
                
                return { success: false, message: response.error };
            }
        } catch (error) {
            console.error("❌ Signup error:", error);
            showNotification("Server connection failed.", "error");
            setBackendStatus('error');
            return { success: false, message: "Server error" };
        }
    }, []);

    // Place Order
    const placeOrder = async (orderData) => {
        try {
            const response = await api.post('/api/orders', orderData);

            if (response.success) {
                // Clear cart after successful order
                setCart([]);
                localStorage.setItem('cart', JSON.stringify([]));
                
                // Refresh products to update stock
                const productsResponse = await api.get('/api/products');
                if (productsResponse.success && Array.isArray(productsResponse.data)) {
                    setProducts(deduplicateProducts(productsResponse.data));
                }

                showNotification('Order placed successfully!');
                return true;
            } else {
                showNotification(response.error || 'Failed to place order', 'error');
                return false;
            }
        } catch (error) {
            console.error('Place order error:', error);
            showNotification('Error placing order', 'error');
            return false;
        }
    };

    // Fetch Admin Stats (for admin users)
    const fetchAdminStats = useCallback(async () => {
        try {
            const response = await api.get('/api/admin/stats');

            if (response.success) {
                setAdminStats(response.data);
                return response.data;
            }
        } catch (error) {
            console.error('Fetch admin stats error:', error);
        }
        return null;
    }, []);

    // Fetch My Orders (for current logged-in user)
    const fetchMyOrders = useCallback(async () => {
        if (!token) return [];
        try {
            const response = await api.get('/api/orders/myorders');

            if (response.success) {
                setOrders(response.data);
                return response.data;
            }
        } catch (error) {
            console.error('Fetch my orders error:', error);
        }
        return [];
    }, [token]);

    // Fetch All Orders (for admin users)
    const fetchAllOrders = useCallback(async () => {
        try {
            const response = await api.get('/api/orders');

            if (response.success) {
                setOrders(response.data);
                return response.data;
            }
        } catch (error) {
            console.error('Fetch all orders error:', error);
        }
        return [];
    }, []);

    // Fetch All Users (for admin users)
    const fetchAllUsers = useCallback(async () => {
        try {
            const response = await api.get('/api/admin/users');

            if (response.success) {
                setUsers(response.data);
                return response.data;
            }
        } catch (error) {
            console.error('Fetch all users error:', error);
        }
        return [];
    }, []);

    // Cancel Order
    const cancelOrder = useCallback(async (orderId, reason) => {
        try {
            const response = await api.put(`/api/orders/${orderId}/cancel`, { reason });

            if (response.success) {
                showNotification('Order cancelled successfully');
                // Refresh orders
                if (currentUser) {
                    fetchMyOrders();
                }
                return { success: true, data: response.data };
            } else {
                showNotification(response.error || 'Failed to cancel order', 'error');
                return { success: false, message: response.error };
            }
        } catch (error) {
            console.error('Cancel order error:', error);
            showNotification(error.message || 'Error cancelling order', 'error');
            return { success: false, message: error.message };
        }
    }, [currentUser]);

    // Update Order Status (Admin)
    const updateOrderStatus = useCallback(async (orderId, statusData) => {
        try {
            const response = await api.put(`/api/orders/${orderId}/status`, statusData);

            if (response.success) {
                showNotification('Order status updated successfully');
                // Refresh orders
                fetchAllOrders();
                return { success: true, data: response.data };
            } else {
                showNotification(response.error || 'Failed to update order status', 'error');
                return { success: false, message: response.error };
            }
        } catch (error) {
            console.error('Update order status error:', error);
            showNotification(error.message || 'Error updating order status', 'error');
            return { success: false, message: error.message };
        }
    }, []);

    // Get Order Tracking
    const getOrderTracking = useCallback(async (orderId) => {
        try {
            const response = await api.get(`/api/orders/${orderId}/tracking`);

            if (response.success) {
                return { success: true, data: response.data };
            } else {
                return { success: false, message: response.error };
            }
        } catch (error) {
            console.error('Get order tracking error:', error);
            return { success: false, message: error.message };
        }
    }, []);

    const value = {
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        orders,
        users,
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        getCartTotal,
        getCartCount,
        wishlist,
        toggleWishlist,
        isInWishlist,
        currentUser,
        token,
        login,
        logout,
        signup,
        updateProfile,
        notification,
        showNotification,
        lastSynced,
        placeOrder,
        adminStats,
        fetchAdminStats,
        fetchMyOrders,
        fetchAllOrders,
        fetchAllUsers,
        cancelOrder,
        updateOrderStatus,
        getOrderTracking,
        backendStatus,  // Expose backend status to components
        isAuthChecked   // Expose auth check status
    };

    return (
        <ShopContext.Provider value={value}>
            {children}
        </ShopContext.Provider>
    );
};
