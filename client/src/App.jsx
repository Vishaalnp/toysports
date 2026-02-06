import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ShopProvider } from './context/ShopContext';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import CategoryPage from './pages/CategoryPage';
import ProductDetails from './pages/ProductDetails';
import Login from './pages/Login';
import Signup from './pages/Signup';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import Wishlist from './pages/Wishlist';
import AnimatedBackground from './components/layout/AnimatedBackground';
import Toast from './components/ui/Toast';
import SearchPage from './pages/SearchPage';
import Dashboard from './pages/Dashboard';
import AdminPage from './pages/AdminPage';
import About from './pages/About';
import SmoothScroll from './components/layout/SmoothScroll';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AuthRequired from './components/auth/AuthRequired';

import { useShop } from './context/ShopContext';

import { useNavigate } from 'react-router-dom';

// Inner component to access useLocation
const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <Routes location={location} key={location.pathname}>
      <Route path="/" element={<Home />} />
      <Route path="/category/:type" element={<CategoryPage />} />
      <Route path="/product/:id" element={<ProductDetails />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<AuthRequired><CheckoutPage /></AuthRequired>} />
      <Route path="/wishlist" element={<Wishlist />} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/about" element={<About />} />
      <Route path="/admin" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} />
    </Routes>
  );
};

// Separated content to use ShopContext
const AppContent = () => {
  const { notification, isAuthChecked } = useShop();
  const navigate = useNavigate();
  const location = useLocation();

  // Show loading screen while checking auth
  if (!isAuthChecked) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg font-semibold text-gray-700">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen font-sans text-primary">
      <AnimatedBackground />
      <Toast notification={notification} />
      <Header />
      <main className="flex-grow">
        <AnimatedRoutes />
      </main>
      <Footer />
    </div>
  );
};


function App() {
  return (
    <ShopProvider>
      <Router>
        <SmoothScroll>
          <AppContent />
        </SmoothScroll>
      </Router>
    </ShopProvider>
  );
}

export default App;
