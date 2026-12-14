import React, { useState, useEffect } from 'react';
import { ShoppingBag, Minus, Plus, Trash2 } from 'lucide-react';
import Button from '../ui/Button';
import { formatPrice } from '../../utils/helpers';
import { cartService } from '../../services/cartService';
import { authService } from '../../services/authService';

const Cart = ({ navigate, updateCart, cart = [] }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showClearModal, setShowClearModal] = useState(false);

  useEffect(() => {
    fetchCartItems();
  }, []);

  const fetchCartItems = async () => {
    try {
      setLoading(true);
      
      // Check if user is authenticated
      if (!authService.isAuthenticated()) {
        setCartItems([]);
        if (updateCart) updateCart(prev => prev.filter(item => item.isSample));
        return;
      }
      
      const items = await cartService.getCartItems();
      setCartItems(items);
      
      // Also update global cart state for navbar icon
      if (updateCart) {
        const globalCartItems = items.map(item => ({
          id: item.cartItemId,
          productId: item.productId,
          name: item.productName,
          price: item.productPrice,
          qty: item.quantity,
          image: item.productImageUrl || '',
          description: item.productDescription,
        }));
        updateCart(prev => [...globalCartItems, ...prev.filter(item => item.isSample)]);
      }
    } catch (error) {
      console.error('Failed to fetch cart items:', error);
      // If authentication fails, show empty cart
      if (error.message?.includes('401') || error.message?.includes('Unauthorized')) {
        setCartItems([]);
        if (updateCart) updateCart(prev => prev.filter(item => item.isSample));
      }
    } finally {
      setLoading(false);
    }
  };

  const sampleCartItems = cart.filter(item => item.isSample).map(item => ({
    cartItemId: item.productId || item.id,
    productId: item.productId || item.id,
    productName: item.name,
    productPrice: item.price,
    quantity: item.qty,
    totalPrice: item.price * item.qty,
    productImageUrl: item.imageUrl || item.image || '',
    productDescription: item.description,
    isSample: true,
  }));
  const displayedCartItems = [...cartItems, ...sampleCartItems];

  const updateQuantity = async (productId, newQuantity) => {
    if (newQuantity <= 0) {
      await removeItem(productId);
      return;
    }

    if (sampleCartItems.some(item => item.productId === productId)) {
      if (updateCart) {
        updateCart(prev => prev.map(item =>
          (item.productId || item.id) === productId ? { ...item, qty: newQuantity } : item
        ));
      }
      return;
    }
    
    // Check if user is authenticated
    if (!authService.isAuthenticated()) {
      return;
    }
    
    // Optimistic update - update local state first
    const previousItems = [...cartItems];
    setCartItems(prev => prev.map(item => 
      item.productId === productId 
        ? { ...item, quantity: newQuantity, totalPrice: item.productPrice * newQuantity }
        : item
    ));
    
    // Update global cart state for navbar icon
    if (updateCart) {
      updateCart(prev => prev.map(item => 
        (item.productId || item.id) === productId 
          ? { ...item, qty: newQuantity }
          : item
      ));
    }
    
    try {
      await cartService.updateCartItem(productId, newQuantity);
      // If successful, keep the optimistic update
    } catch (error) {
      console.error('Failed to update quantity:', error);
      // Revert optimistic update on error
      setCartItems(previousItems);
      // Also revert global cart state
      if (updateCart) {
        updateCart(prev => prev.map(item => 
          (item.productId || item.id) === productId 
            ? { ...item, qty: previousItems.find(p => p.productId === productId)?.quantity || item.qty }
            : item
        ));
      }
    }
  };

  const removeItem = async (productId) => {
    if (sampleCartItems.some(item => item.productId === productId)) {
      if (updateCart) {
        updateCart(prev => prev.filter(item => (item.productId || item.id) !== productId));
      }
      return;
    }

    // Check if user is authenticated
    if (!authService.isAuthenticated()) {
      return;
    }
    
    // Optimistic update - remove item locally first
    const previousItems = [...cartItems];
    setCartItems(prev => prev.filter(item => item.productId !== productId));
    
    // Update global cart state for navbar icon
    if (updateCart) {
      updateCart(prev => prev.filter(item => (item.productId || item.id) !== productId));
    }
    
    try {
      await cartService.removeFromCart(productId);
      // If successful, keep the optimistic update
    } catch (error) {
      console.error('Failed to remove item:', error);
      // Revert optimistic update on error
      setCartItems(previousItems);
      // Also revert global cart state
      if (updateCart) {
        updateCart(previousItems.map(item => ({
          id: item.cartItemId,
          productId: item.productId,
          name: item.productName,
          price: item.productPrice,
          qty: item.quantity,
          image: item.productImageUrl || '',
          description: item.productDescription,
        })));
      }
    }
  };

  const clearCart = async () => {
    // Optimistic update - clear cart locally first
    const previousItems = [...cartItems];
    const previousSampleItems = cart.filter(item => item.isSample);
    setCartItems([]);
    
    // Update global cart state for navbar icon
    if (updateCart) {
      updateCart([]);
    }

    if (!authService.isAuthenticated()) {
      return;
    }
    
    try {
      await cartService.clearCart();
      // If successful, keep the optimistic update
    } catch (error) {
      console.error('Failed to clear cart:', error);
      // Revert optimistic update on error
      setCartItems(previousItems);
      // Also revert global cart state
      if (updateCart) {
        updateCart([
          ...previousItems.map(item => ({
            id: item.cartItemId,
            productId: item.productId,
            name: item.productName,
            price: item.productPrice,
            qty: item.quantity,
            image: item.productImageUrl || '',
            description: item.productDescription,
          })),
          ...previousSampleItems,
        ]);
      }
    }
  };
  
  const handleClearCartClick = () => {
    setShowClearModal(true);
  };

  const handleConfirmClearCart = async () => {
    await clearCart();
    setShowClearModal(false);
  };

  const handleCancelClearCart = () => {
    setShowClearModal(false);
  };
  
  const total = displayedCartItems.reduce((acc, item) => acc + item.totalPrice, 0);
  const shippingCost = total < 1000 ? 25 : 0;
  const finalTotal = total + shippingCost;
  const hasSampleItems = sampleCartItems.length > 0;
  
  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h2 className="text-3xl font-bold mb-8">Shopping Cart</h2>
      
      {loading ? (
        <div className="text-center py-20">
          <p className="text-zinc-500">Loading cart...</p>
        </div>
      ) : displayedCartItems.length === 0 ? (
        <div className="text-center py-20 bg-zinc-50">
          <ShoppingBag size={48} className="mx-auto text-zinc-300 mb-4" />
          <p className="text-zinc-500 mb-6">Your cart is currently empty.</p>
          <Button onClick={() => navigate('/shop')} className="mx-auto">Start Shopping</Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-12">
          <div className="md:col-span-2 space-y-6">
            {displayedCartItems.map(item => (
              <div key={item.cartItemId} className="flex gap-4 p-4 border border-zinc-100 items-center">
                <img src={item.productImageUrl || 'https://via.placeholder.com/400'} className="w-20 h-20 object-cover bg-zinc-100" alt={item.productName} />
                <div className="flex-1">
                  <h3 className="font-medium">{item.productName}</h3>
                  <p className="text-zinc-500 text-sm">{formatPrice(item.productPrice)}</p>
                  <p className="text-zinc-400 text-xs mt-1 line-clamp-2">{item.productDescription}</p>
                </div>
                <div className="flex items-center gap-3 bg-zinc-50 px-3 py-1">
                  <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="hover:text-black text-zinc-500"><Minus size={14}/></button>
                  <span className="text-sm font-medium w-4 text-center">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="hover:text-black text-zinc-500"><Plus size={14}/></button>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatPrice(item.totalPrice)}</p>
                </div>
                <button onClick={() => removeItem(item.productId)} className="text-zinc-400 hover:text-red-600">
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
          
          <div className="bg-zinc-50 p-6 h-fit space-y-6">
            <h3 className="font-semibold text-lg">Order Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal</span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Shipping</span>
                <span>{shippingCost === 0 ? 'Free' : formatPrice(shippingCost)}</span>
              </div>
            </div>
            <div className="border-t border-zinc-200 pt-4 flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>{formatPrice(finalTotal)}</span>
            </div>
            <Button 
              variant="outline" 
              className="w-full mb-3" 
              onClick={handleClearCartClick}
            >
              Clear Cart
            </Button>
            <Button
              className="w-full"
              onClick={() => navigate('/order-summary')}
              disabled={hasSampleItems}
            >
              {hasSampleItems ? 'Samples Cannot Be Checked Out' : 'Proceed to Checkout'}
            </Button>
            {hasSampleItems && (
              <p className="text-sm text-zinc-500">
                Sample products are for preview only and cannot be checked out. Remove them to order database products.
              </p>
            )}
          </div>
        </div>
      )}
      
      {/* CLEAR CART CONFIRMATION MODAL */}
      {showClearModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <div className="mb-4">
                <h3 className="text-lg font-medium text-gray-900">Clear Cart</h3>
                <p className="text-sm text-gray-500">This action cannot be undone.</p>
              </div>
              
              <div className="mb-6">
                <p className="text-sm text-gray-700">
                  Are you sure you want to clear your entire cart? All items will be removed and this action cannot be undone.
                </p>
              </div>
              
              <div className="flex justify-end gap-3">
                <Button 
                  variant="secondary" 
                  onClick={handleCancelClearCart}
                  className="px-4 py-2 border border-gray-300"
                >
                  Cancel
                </Button>
                <Button 
                  variant="danger" 
                  onClick={handleConfirmClearCart}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white"
                >
                  Clear Cart
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
