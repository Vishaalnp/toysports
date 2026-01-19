import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { PRODUCTS as initialMockProducts } from '../data/mockProducts';

const ShopContext = createContext();

export const useShop = () => useContext(ShopContext);

export const ShopProvider = ({ children }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lastSynced, setLastSynced] = useState(new Date());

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

    const [currentUser, setCurrentUser] = useState(() => {
        const saved = localStorage.getItem('currentUser');
        return saved ? JSON.parse(saved) : null;
    });

    const [token, setToken] = useState(() => localStorage.getItem('token'));

    const [cart, setCart] = useState(() => {
        const saved = localStorage.getItem('cart');
        return saved ? JSON.parse(saved) : [];
    });

    const [wishlist, setWishlist] = useState(() => {
        const saved = localStorage.getItem('wishlist');
        return saved ? JSON.parse(saved) : [];
    });

    // Fetch Products from Backend
    useEffect(() => {
        let isMounted = true;
        
        const fetchProducts = async () => {
            // Prevent multiple simultaneous fetches
            if (!isMounted) return;
            
            try {
                const res = await fetch('/api/products');
                const data = await res.json();
                
                if (!isMounted) return; // Don't update if component unmounted
                
                // Deduplicate products from backend
                const uniqueProducts = deduplicateProducts(data);
                
                // If backend has no products, fallback to mock data for demo
                if (uniqueProducts.length === 0) {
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
                } else {
                    setProducts(uniqueProducts);
                }
                setLastSynced(new Date());
            } catch (error) {
                console.error("Error fetching products:", error);
                // Fallback on error only on first load
                if (isMounted && products.length === 0) {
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
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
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
        localStorage.setItem('cart', JSON.stringify(cart));
    }, [cart]);

    useEffect(() => {
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
    }, [wishlist]);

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
            const res = await fetch('/api/products', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newProduct)
            });

            if (res.ok) {
                const data = await res.json();
                setProducts(prev => deduplicateProducts([data, ...prev]));
                showNotification(`Product "${data.name}" added successfully!`);
                return data;
            } else {
                const errorData = await res.json().catch(() => ({ message: 'Failed to add product' }));
                throw new Error(errorData.message || 'Failed to add product');
            }
        } catch (error) {
            console.error('Add product error:', error);
            showNotification(error.message || 'Error adding product', 'error');
            // Fallback for demo if backend fails or not connected
            const productWithId = { ...newProduct, id: Date.now(), _id: `local-${Date.now()}` };
            setProducts(prev => deduplicateProducts([productWithId, ...prev]));
            showNotification(`Product "${newProduct.name}" added (Local Mode)!`, 'warning');
            return productWithId;
        }
    };

    const updateProduct = async (updatedProduct) => {
        try {
            const res = await fetch(`/api/products/${updatedProduct.id || updatedProduct._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(updatedProduct)
            });

            if (res.ok) {
                const data = await res.json();
                setProducts(prev => deduplicateProducts(
                    prev.map(p => {
                        const currentId = p._id || p.id;
                        const dataId = data._id || data.id;
                        return currentId === dataId ? data : p;
                    })
                ));
                showNotification(`Product "${data.name}" updated!`);
            } else {
                throw new Error('Failed to update product');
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
            const res = await fetch(`/api/products/${productId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                // Remove product from state using both id and _id for compatibility
                setProducts(prev => prev.filter(p => {
                    const currentId = p._id || p.id;
                    return currentId !== productId;
                }));
                showNotification(`Product removed.`);
            } else {
                const errorData = await res.json().catch(() => ({ message: 'Failed to delete product' }));
                throw new Error(errorData.message || 'Failed to delete product');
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
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const contentType = res.headers.get("content-type");
            if (!contentType || !contentType.includes("application/json")) {
                const text = await res.text();
                console.error("Non-JSON response from server:", text);
                showNotification("Server error: Backend not reachable", "error");
                return { success: false, message: "Backend not reachable" };
            }

            const data = await res.json();

            if (res.ok) {
                setCurrentUser(data);
                setToken(data.token);
                showNotification(`Welcome back, ${data.name}!`);
                return { success: true, user: data };
            } else {
                showNotification(data.message || "Invalid email or password.", "error");
                return { success: false, message: data.message };
            }
        } catch (error) {
            console.error("Login error:", error);
            showNotification("Server connection failed.", "error");
            return { success: false, message: "Server error" };
        }
    }, []);

    const logout = () => {
        setCurrentUser(null);
        setToken(null);
        showNotification("Logged out successfully.");
    };

    const updateProfile = async (profileData) => {
        try {
            const res = await fetch('/api/auth/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(profileData)
            });

            if (res.ok) {
                const data = await res.json();
                setCurrentUser(data);
                setToken(data.token);
                localStorage.setItem('token', data.token);
                localStorage.setItem('currentUser', JSON.stringify(data));
                showNotification('Profile updated successfully!');
                return { success: true, user: data };
            } else {
                const error = await res.json();
                showNotification(error.message || 'Failed to update profile');
                return { success: false, message: error.message };
            }
        } catch (error) {
            console.error('Profile update error:', error);
            showNotification('Error updating profile');
            return { success: false, message: error.message };
        }
    };

    const signup = useCallback(async (userData) => {
        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });

            const contentType = res.headers.get("content-type");
            if (!contentType || !contentType.includes("application/json")) {
                const text = await res.text();
                console.error("Non-JSON response from server:", text);
                showNotification("Server error: Backend not reachable", "error");
                return { success: false, message: "Backend not reachable" };
            }

            const data = await res.json();

            if (res.ok) {
                setCurrentUser(data);
                setToken(data.token);
                showNotification(`Welcome to ToySports, ${data.name}!`);
                return { success: true, user: data };
            } else {
                showNotification(data.message || "Signup failed.", "error");
                return { success: false, message: data.message };
            }
        } catch (error) {
            console.error("Signup error:", error);
            showNotification("Server connection failed.", "error");
            return { success: false, message: "Server error" };
        }
    }, []);

    // Place Order
    const placeOrder = async (orderData) => {
        try {
            const res = await fetch('/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(orderData)
            });

            const data = await res.json();

            if (res.ok) {
                // Clear cart after successful order
                setCart([]);
                localStorage.setItem('cart', JSON.stringify([]));
                
                // Refresh products to update stock
                const productsRes = await fetch('/api/products');
                if (productsRes.ok) {
                    const productsData = await productsRes.json();
                    setProducts(deduplicateProducts(productsData));
                }

                showNotification('Order placed successfully!');
                return true;
            } else {
                showNotification(data.message || 'Failed to place order', 'error');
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
            const res = await fetch('/api/admin/stats', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                const data = await res.json();
                setAdminStats(data);
                return data;
            }
        } catch (error) {
            console.error('Fetch admin stats error:', error);
        }
        return null;
    }, [token]);

    // Fetch All Orders (for admin users)
    const fetchAllOrders = useCallback(async () => {
        try {
            const res = await fetch('/api/orders', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                const data = await res.json();
                setOrders(data);
                return data;
            }
        } catch (error) {
            console.error('Fetch all orders error:', error);
        }
        return [];
    }, [token]);

    // Fetch All Users (for admin users)
    const fetchAllUsers = useCallback(async () => {
        try {
            const res = await fetch('/api/admin/users', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                const data = await res.json();
                setUsers(data);
                return data;
            }
        } catch (error) {
            console.error('Fetch all users error:', error);
        }
        return [];
    }, [token]);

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
        fetchAllOrders,
        fetchAllUsers
    };

    return (
        <ShopContext.Provider value={value}>
            {children}
        </ShopContext.Provider>
    );
};
