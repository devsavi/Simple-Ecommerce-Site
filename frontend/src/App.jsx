import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle, X } from 'lucide-react';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Hero from './components/common/Hero';
import Shop from './components/shop/Shop';
import ProductDetails from './components/shop/ProductDetails';
import Cart from './components/shop/Cart';
import Checkout from './components/shop/Checkout';
import OrderSuccess from './components/common/OrderSuccess';
import OrderSummary from './components/shop/OrderSummary';
import Register from './components/auth/Register';
import Login from './components/auth/Login';
import AdminDashboard from './components/admin/AdminDashboard';
import UserProfile from './components/shop/UserProfile';
import ProductCard from './components/shop/ProductCard';
import Button from './components/ui/Button';
import PrivacyPolicy from './components/common/PrivacyPolicy';
import TermsOfService from './components/common/TermsOfService';
import FAQ from './components/common/FAQ';
import Contact from './components/common/Contact';
import { MOCK_USERS } from './data/mockData';
import { SAMPLE_PRODUCTS } from './data/sampleProducts';
import { generateId } from './utils/helpers';
import { authService } from './services/authService';
import { productService } from './services/productService';
import { cartService } from './services/cartService';
import { orderService } from './services/orderService';

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Global State
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('loopcart_cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  }); // null or user object
  const [usersList, setUsersList] = useState(MOCK_USERS);
  const [orders, setOrders] = useState(() => {
    const savedOrders = localStorage.getItem('loopcart_orders');
    return savedOrders ? JSON.parse(savedOrders) : [];
  });
  const [toast, setToast] = useState(null);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // Load from local storage and fetch products on mount
  useEffect(() => {
    fetchProducts();
    if (user) fetchCartItems();
  }, [user]);

  // Fetch cart items from API
  const fetchCartItems = async () => {
    try {
      const cartItems = await cartService.getCartItems();
      // Update local cart state with API data for UI purposes
      const localCartItems = cartItems.map(item => ({
        id: item.cartItemId,
        productId: item.productId,
        name: item.productName,
        price: item.productPrice,
        qty: item.quantity,
        image: item.productImageUrl || '',
        description: item.productDescription,
      }));
      setCart(prev => [...localCartItems, ...prev.filter(item => item.isSample)]);
    } catch (error) {
      console.error('Failed to fetch cart items:', error);
    }
  };

  // Fetch products from API
  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const response = await productService.getAllProducts();
      const sampleNames = new Set(SAMPLE_PRODUCTS.map(product => product.name));
      setProducts([
        ...SAMPLE_PRODUCTS,
        ...response.filter(product => !sampleNames.has(product.name)),
      ]);
    } catch (error) {
      console.error('Failed to fetch products:', error);
      setProducts(SAMPLE_PRODUCTS);
      showToast('Failed to load products', 'danger');
    } finally {
      setLoadingProducts(false);
    }
  };

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem('loopcart_cart', JSON.stringify(cart));
    localStorage.setItem('loopcart_orders', JSON.stringify(orders));
  }, [cart, orders]);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  // --- ACTIONS ---

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const addToCart = async (product, qty = 1) => {
    const productId = product.productId || product.id;

    if (product.isSample) {
      setCart(prev => {
        const existing = prev.find(item => (item.productId || item.id) === productId);
        if (existing) {
          return prev.map(item => (item.productId || item.id) === productId ? { ...item, qty: item.qty + qty } : item);
        }
        return [...prev, { ...product, qty }];
      });
      showToast(`Added ${product.name} to cart`);
      return;
    }

    // Check if user is authenticated
    if (!user) {
      showToast('Please login to add items to cart', 'danger');
      navigate('/login');
      return;
    }

    try {
      await cartService.addToCart(productId, qty);
      
      // Update local state for UI
      setCart(prev => {
        const existing = prev.find(item => (item.productId || item.id) === productId);
        if (existing) {
          return prev.map(item => (item.productId || item.id) === productId ? { ...item, qty: item.qty + qty } : item);
        }
        return [...prev, { ...product, qty }];
      });
      
      showToast(`Added ${product.name} to cart`);
    } catch (error) {
      console.error('Failed to add to cart:', error);
      showToast('Failed to add item to cart', 'danger');
    }
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateCartQty = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.qty + delta);
        return { ...item, qty: newQty };
      }
      return item;
    }));
  };

  const handleLogin = async (usernameOrEmail, password) => {
    try {
      const response = await authService.login(usernameOrEmail, password);
      if (response.user) {
        setUser(response.user);
        // Fetch cart items after login
        await fetchCartItems();
        // Check user role and redirect accordingly
        if (response.user.role?.toUpperCase() === 'ADMIN') {
          navigate('/admin');
          showToast(`Welcome back, ${response.user.username || 'Admin'}!`);
        } else {
          navigate('/profile');
          showToast(`Welcome back, ${response.user.username || response.user.fullName || 'User'}!`);
        }
      }
    } catch (error) {
      showToast(error.message || 'Login failed. Please check your credentials.', 'danger');
    }
  };

  const handleRegister = (user) => {
    setUser(user);
    // Check user role and redirect accordingly
    if (user.role?.toUpperCase() === 'ADMIN') {
      navigate('/admin');
      showToast(`Welcome to your admin account, ${user.username || 'Admin'}!`);
    } else {
      navigate('/profile');
      showToast(`Welcome to our platform, ${user.username || user.fullName || 'User'}!`);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setCart([]); // Clear cart when user logs out
    localStorage.removeItem('loopcart_cart'); // Clear cart from localStorage
    authService.logout();
    navigate('/');
    showToast('You\'ve been logged out successfully');
  };

  const placeOrder = () => {
    setCart([]);
    localStorage.removeItem('loopcart_cart');
    navigate('/order-success');
  };

  // --- ADMIN ACTIONS ---
  
  const addProduct = async (product) => {
    try {
      await productService.createProduct(product);
      await fetchProducts();
      showToast('Product added to your catalog');
    } catch (error) {
      console.error('Failed to add product:', error);
      // Don't show error toast for session expired - redirect happens automatically
      if (!error.message.includes('Session expired')) {
        showToast('Failed to add product', 'danger');
      }
    }
  };

  const updateProduct = async (updatedProduct) => {
    try {
      await productService.updateProduct(updatedProduct.productId, updatedProduct);
      await fetchProducts();
      showToast('Product updated successfully');
    } catch (error) {
      console.error('Failed to update product:', error);
      if (!error.message.includes('Session expired')) {
        showToast('Failed to update product', 'danger');
      }
    }
  };

  const deleteProduct = async (id) => {
    try {
      const result = await productService.deleteProduct(id);
      await fetchProducts();
      return "Product deleted successfully";
    } catch (error) {
      console.error('Failed to delete product:', error);
      if (error.message.includes('Session expired')) {
        // Session expired is handled by apiCall
      }
      return error.message; // Return the backend error message
    }
  };

  // --- RENDER LOGIC ---

  const HomePage = () => (
    <>
      <Hero navigate={navigate} />
      <div className="py-10 bg-white">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">Trending Now</h2>
          <p className="text-zinc-500">Handpicked items just for you.</p>
        </div>
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
           {products.filter(p => p.status === 'ACTIVE').slice(0, 3).map(p => (
             <ProductCard 
               key={p.productId || p.id} 
               product={p} 
               navigate={navigate} 
               addToCart={addToCart} 
             />
           ))}
        </div>
      </div>
      <div className="bg-zinc-100 py-10 px-6">
         <div className="max-w-5xl mx-auto flex flex-col items-center justify-center space-y-12">
            <Button variant="outline" onClick={() => navigate('/shop')}>View Full Collection</Button>
            <h2 className="text-4xl font-serif">"Simplicity is the ultimate sophistication."</h2>
         </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900 selection:bg-zinc-900 selection:text-white">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-24 right-6 z-50 px-6 py-4 rounded shadow-2xl flex items-center gap-3 animate-slide-in ${toast.type === 'danger' ? 'bg-red-500 text-white' : 'bg-zinc-900 text-white'}`}>
          {toast.type === 'success' ? <CheckCircle size={20}/> : <X size={20}/>}
          {toast.message}
        </div>
      )}

      <Routes>
        <Route path="/" element={
          <>
            <Navbar user={user} cart={cart} navigate={navigate} handleLogout={handleLogout} products={products} />
            <main className="animate-fade-in">
              <HomePage />
            </main>
            <Footer showToast={showToast} />
          </>
        } />
        
        <Route path="/shop" element={
          <>
            <Navbar user={user} cart={cart} navigate={navigate} handleLogout={handleLogout} products={products} />
            <main className="animate-fade-in">
              <Shop 
                products={products} 
                addToCart={addToCart} 
                navigate={navigate} 
              />
            </main>
            <Footer showToast={showToast} />
          </>
        } />
        
        <Route path="/product/:id" element={
          <>
            <Navbar user={user} cart={cart} navigate={navigate} handleLogout={handleLogout} products={products} />
            <main className="animate-fade-in">
              <ProductDetails 
                products={products} 
                addToCart={addToCart} 
                navigate={navigate} 
              />
            </main>
            <Footer showToast={showToast} />
          </>
        } />
        
        <Route path="/cart" element={
          <>
            <Navbar user={user} cart={cart} navigate={navigate} handleLogout={handleLogout} products={products} />
            <main className="animate-fade-in">
              <Cart navigate={navigate} updateCart={setCart} cart={cart} />
            </main>
            <Footer showToast={showToast} />
          </>
        } />
        
        <Route path="/order-summary" element={
          user ? (
            <>
              <Navbar user={user} cart={cart} navigate={navigate} handleLogout={handleLogout} products={products} />
              <main className="animate-fade-in">
                <OrderSummary 
                  cart={cart} 
                  navigate={navigate} 
                  showToast={showToast}
                  setCart={setCart}
                />
              </main>
              <Footer showToast={showToast} />
            </>
          ) : (
            <>
              <Navbar user={user} cart={cart} navigate={navigate} handleLogout={handleLogout} products={products} />
              <main className="animate-fade-in">
                <Login handleLogin={handleLogin} />
              </main>
              <Footer showToast={showToast} />
            </>
          )
        } />
        
        <Route path="/checkout" element={
          user ? (
            <>
              <Navbar user={user} cart={cart} navigate={navigate} handleLogout={handleLogout} products={products} />
              <main className="animate-fade-in">
                <Checkout 
                  navigate={navigate}
                  showToast={showToast}
                  setCart={setCart}
                  fetchProducts={fetchProducts}
                />
              </main>
              <Footer showToast={showToast} />
            </>
          ) : (
            <>
              <Navbar user={user} cart={cart} navigate={navigate} handleLogout={handleLogout} products={products} />
              <main className="animate-fade-in">
                <Login handleLogin={handleLogin} />
              </main>
              <Footer showToast={showToast} />
            </>
          )
        } />
        
        <Route path="/order-success" element={
          <>
            <Navbar user={user} cart={cart} navigate={navigate} handleLogout={handleLogout} products={products} />
            <main className="animate-fade-in">
              <OrderSuccess navigate={navigate} />
            </main>
            <Footer showToast={showToast} />
          </>
        } />
        
        <Route path="/login" element={
          <>
            <Navbar user={user} cart={cart} navigate={navigate} handleLogout={handleLogout} products={products} />
            <main className="animate-fade-in">
              <Login handleLogin={handleLogin} />
            </main>
            <Footer showToast={showToast} />
          </>
        } />
        
        <Route path="/register" element={
          <>
            <Navbar user={user} cart={cart} navigate={navigate} handleLogout={handleLogout} products={products} />
            <main className="animate-fade-in">
              <Register handleRegister={handleRegister} navigate={navigate} />
            </main>
            <Footer showToast={showToast} />
          </>
        } />
        
        <Route path="/profile" element={
          user ? (
            <>
              <Navbar user={user} cart={cart} navigate={navigate} handleLogout={handleLogout} products={products} />
              <main className="animate-fade-in">
                <UserProfile user={user} navigate={navigate} />
              </main>
              <Footer showToast={showToast} />
            </>
          ) : (
            <>
              <Navbar user={user} cart={cart} navigate={navigate} handleLogout={handleLogout} products={products} />
              <main className="animate-fade-in">
                <Login handleLogin={handleLogin} />
              </main>
              <Footer showToast={showToast} />
            </>
          )
        } />
        
        <Route path="/admin" element={
          user?.role?.toUpperCase() === 'ADMIN' ? (
            <main className="animate-fade-in">
              <AdminDashboard 
                products={products.filter(product => !product.isSample)}
                orders={orders} 
                usersList={usersList} 
                addProduct={addProduct} 
                updateProduct={updateProduct} 
                deleteProduct={deleteProduct} 
                navigate={navigate}
                showToast={showToast}
                loadingProducts={loadingProducts}
              />
            </main>
          ) : (
            <>
              <Navbar user={user} cart={cart} navigate={navigate} handleLogout={handleLogout} />
              <main className="animate-fade-in">
                <Login handleLogin={handleLogin} />
              </main>
              <Footer showToast={showToast} />
            </>
          )
        } />
        
        <Route path="/privacy-policy" element={
          <>
            <Navbar user={user} cart={cart} navigate={navigate} handleLogout={handleLogout} products={products} />
            <main className="animate-fade-in">
              <PrivacyPolicy />
            </main>
            <Footer showToast={showToast} />
          </>
        } />
        
        <Route path="/terms-of-service" element={
          <>
            <Navbar user={user} cart={cart} navigate={navigate} handleLogout={handleLogout} products={products} />
            <main className="animate-fade-in">
              <TermsOfService />
            </main>
            <Footer showToast={showToast} />
          </>
        } />
        
        <Route path="/faq" element={
          <>
            <Navbar user={user} cart={cart} navigate={navigate} handleLogout={handleLogout} products={products} />
            <main className="animate-fade-in">
              <FAQ />
            </main>
            <Footer showToast={showToast} />
          </>
        } />
        
        <Route path="/contact" element={
          <>
            <Navbar user={user} cart={cart} navigate={navigate} handleLogout={handleLogout} products={products} />
            <main className="animate-fade-in">
              <Contact showToast={showToast} />
            </main>
            <Footer showToast={showToast} />
          </>
        } />
      </Routes>
    </div>
  );
}

export default App;
