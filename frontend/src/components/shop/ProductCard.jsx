import React from 'react';
import { Plus } from 'lucide-react';
import { formatPrice } from '../../utils/helpers';

const ProductCard = ({ product, navigate, addToCart }) => (
  <div className="group cursor-pointer flex flex-col gap-3">
    <div 
      className="relative aspect-[3/4] overflow-hidden bg-zinc-100"
      onClick={() => { navigate(`/product/${product.productId || product.id}-${product.name.toLowerCase().replace(/\s+/g, '-')}`); }}
    >
      <img 
        src={product.imageUrl || product.image || 'https://via.placeholder.com/400'}
        alt={product.name}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
      
      <button 
        onClick={(e) => { e.stopPropagation(); addToCart(product); }}
        className="absolute bottom-4 right-4 bg-white text-black p-3 rounded-full shadow-lg opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:bg-zinc-900 hover:text-white"
      >
        <Plus size={20} />
      </button>
    </div>
    <div>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs text-zinc-500 uppercase tracking-wide">{product.category}</p>
          <h3 
            className="font-medium text-lg mt-1 group-hover:underline decoration-1 underline-offset-4"
            onClick={() => { navigate(`/product/${product.productId || product.id}-${product.name.toLowerCase().replace(/\s+/g, '-')}`); }}
          >
            {product.name}
          </h3>
        </div>
        <div className="text-right">
          <span className="font-semibold text-zinc-900 block">{formatPrice(product.price)}</span>
          <span className="text-xs text-zinc-500">Stock: {product.stockQuantity}</span>
        </div>
      </div>
    </div>
  </div>
);

export default ProductCard;
