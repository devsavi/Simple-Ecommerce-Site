import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowRight, Star, Minus, Plus } from 'lucide-react';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { formatPrice } from '../../utils/helpers';
import { orderService } from '../../services/orderService';

const ProductDetails = ({ products, addToCart, navigate }) => {
  const { id } = useParams();
  const selectedProduct = products.find(product => {
    const productId = String(product.productId || product.id);
    return id === productId || id.startsWith(`${productId}-`);
  });
  const [quantity, setQuantity] = useState(1);
  const [ordering, setOrdering] = useState(false);

  const handleDirectOrder = async () => {
    const directOrder = {
      items: [{
        productId: selectedProduct.productId || selectedProduct.id,
        productName: selectedProduct.name,
        quantity: quantity,
        productPrice: selectedProduct.price,
        totalPrice: selectedProduct.price * quantity,
        productImageUrl: selectedProduct.imageUrl || selectedProduct.image
      }],
      totalAmount: selectedProduct.price * quantity
    };
    navigate('/order-summary', { state: { directOrder } });
  };

  if (!selectedProduct) return (
    <div className="max-w-7xl mx-auto px-6 py-12 text-center">
      <p className="text-zinc-500">Product not found</p>
    </div>
  );
  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <button onClick={() => navigate('/shop')} className="mb-8 flex items-center text-sm text-zinc-500 hover:text-black">
        <ArrowRight className="rotate-180 mr-2" size={16}/> Back to Shop
      </button>
      <div className="grid md:grid-cols-2 gap-16 items-start">
        <div className="bg-zinc-50 aspect-square overflow-hidden">
           <img src={selectedProduct.imageUrl || selectedProduct.image || 'https://via.placeholder.com/400'} alt={selectedProduct.name} className="w-full h-full object-cover" />
        </div>
        <div className="space-y-8 sticky top-24">
          <div>
             <div className="flex items-center gap-2 mb-2">
               <Badge>{selectedProduct.category}</Badge>
             </div>
             <h1 className="text-4xl font-bold mb-2">{selectedProduct.name}</h1>
             <p className="text-2xl font-light text-zinc-900">{formatPrice(selectedProduct.price)}</p>
             {selectedProduct.stockQuantity !== undefined && (
               <p className="text-sm text-zinc-500 mt-2">In Stock: {selectedProduct.stockQuantity}</p>
             )}
          </div>
          
          <p className="text-zinc-600 leading-relaxed text-lg">{selectedProduct.description}</p>
          
          <div className="pt-6 border-t border-zinc-100 space-y-6">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">Quantity:</span>
              <div className="flex items-center border border-zinc-300">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))} 
                  className="px-3 py-2 hover:bg-zinc-50 transition-colors"
                  disabled={quantity <= 1}
                >
                  <Minus size={16} />
                </button>
                <input 
                  type="number" 
                  value={quantity} 
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 1;
                    const maxQty = selectedProduct.stockQuantity || 999;
                    setQuantity(Math.max(1, Math.min(val, maxQty)));
                  }} 
                  className="w-16 text-center border-0 focus:outline-none" 
                  min="1" 
                  max={selectedProduct.stockQuantity || 999}
                />
                <button 
                  onClick={() => setQuantity(Math.min(selectedProduct.stockQuantity || 999, quantity + 1))} 
                  className="px-3 py-2 hover:bg-zinc-50 transition-colors"
                  disabled={quantity >= (selectedProduct.stockQuantity || 999)}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
            
            <div className="flex gap-4">
              <Button onClick={() => addToCart(selectedProduct, quantity)} className="flex-1 py-4 text-lg">
                Add to Cart
              </Button>
              <Button 
                variant="outline" 
                onClick={handleDirectOrder} 
                className="flex-1 py-4 text-lg"
                disabled={ordering || selectedProduct.isSample}
              >
                {ordering ? 'Ordering...' : selectedProduct.isSample ? 'Sample Only' : 'Order Now'}
              </Button>
            </div>
            {selectedProduct.isSample && (
              <p className="text-xs text-center text-zinc-400">Sample products can be added to your cart, but cannot be checked out.</p>
            )}
            <p className="text-xs text-center text-zinc-400">Free shipping on orders over $1000. Returns within 30 days.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
