import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Menu, X, User, LayoutDashboard, LogOut, Search } from 'lucide-react';

const Navbar = ({ user, cart, navigate, handleLogout, products = [] }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [userMenuTimeout, setUserMenuTimeout] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Calculate total cart quantity
  const totalCartQuantity = cart.reduce((acc, item) => acc + item.qty, 0);

  const filteredSuggestions = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
    product.status === 'ACTIVE' &&
    searchQuery.length >= 3
  ).slice(0, 5); // Limit to 5 suggestions

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (product) => {
    navigate(`/product/${product.productId || product.id}-${product.name.toLowerCase().replace(/\s+/g, '-')}`);
    setSearchQuery('');
    setShowSuggestions(false);
  };

  useEffect(() => {
    setShowSuggestions(searchQuery.length >= 3 && filteredSuggestions.length > 0);
  }, [searchQuery, filteredSuggestions.length]);

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-100">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="text-2xl font-bold tracking-tighter cursor-pointer">
            LoopCart
          </Link>
          <div className="hidden md:flex gap-6 text-sm font-medium text-zinc-600">
            <Link to="/" className="hover:text-black transition-colors">Home</Link>
            <Link to="/shop" className="hover:text-black transition-colors">Shop</Link>
            <Link to="/faq" className="hover:text-black transition-colors">FAQ</Link>
            <Link to="/contact" className="hover:text-black transition-colors">Contact</Link>
          </div>
        </div>

        {/* Search Bar */}
        <div className="hidden md:flex flex-1 max-w-md mx-8 relative">
          <form onSubmit={handleSearch} className="w-full">
            <div className="relative">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => searchQuery.length >= 3 && filteredSuggestions.length > 0 && setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)} // Delay to allow clicking suggestions
                className="w-full pl-4 pr-10 py-3 border border-zinc-300 bg-transparent focus:outline-none focus:ring-1 focus:ring-zinc-900 rounded-none font-medium text-zinc-900 placeholder-zinc-500 transition-all duration-300"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 hover:bg-zinc-200 rounded-none transition-all duration-300"
              >
                <Search size={16} className="text-zinc-600" />
              </button>
            </div>
          </form>

          {/* Search Suggestions */}
          {showSuggestions && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-zinc-200 shadow-lg rounded-none z-50 max-h-96 overflow-y-auto">
              {filteredSuggestions.map((product) => (
                <div
                  key={product.productId}
                  onClick={() => handleSuggestionClick(product)}
                  className="flex items-center gap-3 p-3 hover:bg-zinc-50 cursor-pointer border-b border-zinc-100 last:border-b-0 transition-colors"
                >
                  <img
                    src={product.imageUrl || product.image || 'https://via.placeholder.com/400'}
                    alt={product.name}
                    className="w-12 h-12 object-cover rounded-none bg-zinc-100 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-zinc-900 truncate">{product.name}</h4>
                    <p className="text-sm text-zinc-500">{product.category}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-semibold text-zinc-900">${product.price.toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          {user?.role?.toUpperCase() === 'ADMIN' && (
            <Link to="/admin" className="hidden md:flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-black">
              <LayoutDashboard size={18} /> Dashboard
            </Link>
          )}
          
          <div className="relative">
            <button 
              className="p-2 hover:bg-zinc-100 rounded-full transition-colors" 
              onClick={() => {
                if (!user) {
                  navigate('/register');
                } else {
                  // Always go to profile for logged-in users
                  navigate('/profile');
                }
              }}
              onMouseEnter={() => {
                if (userMenuTimeout) clearTimeout(userMenuTimeout);
                setIsUserMenuOpen(true);
              }}
              onMouseLeave={() => {
                const timeout = setTimeout(() => setIsUserMenuOpen(false), 300);
                setUserMenuTimeout(timeout);
              }}
            >
              <User size={20} className="text-zinc-700" />
            </button>
            {user && isUserMenuOpen && (
               <div 
                 className="absolute right-0 mt-2 w-48 bg-white border border-zinc-100 shadow-xl rounded-lg overflow-hidden p-1 z-10"
                 onMouseEnter={() => {
                   if (userMenuTimeout) clearTimeout(userMenuTimeout);
                   setIsUserMenuOpen(true);
                 }}
                 onMouseLeave={() => {
                   const timeout = setTimeout(() => setIsUserMenuOpen(false), 300);
                   setUserMenuTimeout(timeout);
                 }}
               >
                 <div className="px-4 py-2 text-xs text-zinc-500 border-b border-zinc-50">{user.username}</div>
                 <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                   <LogOut size={14}/> Sign Out
                 </button>
               </div>
            )}
          </div>          <Link to="/cart" className="relative p-2 hover:bg-zinc-100 rounded-full transition-colors">
            <ShoppingBag size={20} className="text-zinc-700" />
            {totalCartQuantity > 0 && (
              <span className="absolute top-0 right-0 h-4 w-4 bg-black text-white text-[10px] font-bold flex items-center justify-center rounded-full">
                {totalCartQuantity}
              </span>
            )}
          </Link>
          
          <button className="md:hidden p-2" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      
      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-zinc-100 p-4 absolute w-full shadow-lg">
          <div className="flex flex-col gap-4">
            <Link to="/" onClick={() => setIsMenuOpen(false)}>Home</Link>
            <Link to="/shop" onClick={() => setIsMenuOpen(false)}>Shop</Link>
            <Link to="/faq" onClick={() => setIsMenuOpen(false)}>FAQ</Link>
            <Link to="/contact" onClick={() => setIsMenuOpen(false)}>Contact</Link>
            {user?.role?.toUpperCase() === 'ADMIN' && (
              <Link to="/admin" onClick={() => setIsMenuOpen(false)}>Admin Dashboard</Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
