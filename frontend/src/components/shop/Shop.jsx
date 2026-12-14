import React, { useState, useMemo, useEffect } from 'react';
import { Filter, Search, X } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import ProductCard from './ProductCard';
import { formatPrice } from '../../utils/helpers';

const Shop = ({ products, addToCart, navigate }) => {
  const [filterCat, setFilterCat] = useState("All");
  const [priceRange, setPriceRange] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const location = useLocation();
  const maxPrice = products.reduce((maximum, product) => {
    const price = Number(product.price);
    return Number.isFinite(price) ? Math.max(maximum, price) : maximum;
  }, 0);
  const selectedPrice = Math.min(priceRange ?? maxPrice, maxPrice);

  // Dynamically generate categories from products data
  const categories = useMemo(() => {
    const uniqueCategories = [...new Set(products.map(p => p.category))];
    return ["All", ...uniqueCategories.sort()];
  }, [products]);

  // Check for search query in URL on component mount
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const searchParam = urlParams.get('search');
    if (searchParam) {
      setSearchQuery(searchParam);
    }
  }, [location.search]);

  const filtered = products.filter(p => 
    (filterCat === "All" || p.category === filterCat) &&
    p.price <= selectedPrice &&
    p.status === 'ACTIVE' &&
    (searchQuery === "" || p.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row gap-12">
        {/* Sidebar */}
        <div className="w-full md:w-64 space-y-8 sticky top-24 h-fit">
          <div>
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Filter size={18}/> Filters</h3>
            <div className="space-y-2">
              {categories.map(cat => (
                <button 
                  key={cat}
                  onClick={() => setFilterCat(cat)}
                  className={`block w-full text-left px-3 py-2 text-sm transition-colors ${filterCat === cat ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-4">Max Price: {formatPrice(selectedPrice)}</h4>
            <input 
              type="range" 
              min="0" 
              max={maxPrice}
              value={selectedPrice}
              disabled={maxPrice === 0}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              className="w-full accent-black h-1 bg-zinc-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        {/* Grid */}
        <div className="flex-1">
          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400" size={18} />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-10 py-3 border-0 bg-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-900 rounded-none font-medium text-zinc-900 placeholder-zinc-500 transition-all duration-300"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-zinc-400 hover:text-zinc-600 p-1 hover:bg-zinc-200 rounded-none transition-all duration-300"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>

          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold">
              {searchQuery ? `Search Results for "${searchQuery}"` : 'Shop All'}
            </h2>
            <span className="text-zinc-500">{filtered.length} products</span>
          </div>
          
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {filtered.map(p => (
                <ProductCard 
                  key={p.productId || p.id}
                  product={p} 
                  navigate={navigate} 
                  addToCart={addToCart} 
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 text-zinc-500">No products found matching your filters.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shop;
