import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import Button from '../ui/Button';
import { formatPrice } from '../../utils/helpers';
import { orderService } from '../../services/orderService';

const OrderSummary = ({ cart, navigate, showToast, setCart }) => {
  const location = useLocation();
  const directOrder = location.state?.directOrder;
  const [loading, setLoading] = useState(false);

  const items = directOrder ? directOrder.items : cart;
  const subtotal = directOrder ? directOrder.totalAmount : cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const shippingCost = subtotal < 1000 ? 25 : 0;
  const total = subtotal + shippingCost;
  const hasSampleItems = items.some(item => item.isSample);

  const handlePlaceOrder = async () => {
    if (hasSampleItems) {
      showToast('Sample products are for preview only and cannot be ordered.', 'danger');
      return;
    }

    setLoading(true);
    try {
      let orderId;
      if (directOrder) {
        const request = {
          items: directOrder.items.map(item => ({
            productId: item.productId,
            quantity: item.quantity
          }))
        };
        orderId = await orderService.createDirectOrder(request);
      } else {
        orderId = await orderService.createOrderFromCart();
        setCart([]);
      }
      navigate('/checkout', { state: { order: await orderService.getOrderById(orderId) } });
    } catch (error) {
      showToast(error.message || 'Failed to place order', 'danger');
    } finally {
      setLoading(false);
    }
  };

  if ((!cart || cart.length === 0) && !directOrder) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center py-20 bg-zinc-50 rounded-lg">
          <ShoppingBag size={48} className="mx-auto text-zinc-300 mb-4" />
          <p className="text-zinc-500 mb-6">Your cart is empty</p>
          <Button onClick={() => navigate('/shop')}>Continue Shopping</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="secondary" onClick={() => navigate(directOrder ? '/shop' : '/cart')} className="flex items-center gap-2">
          <ArrowLeft size={16} />
          {directOrder ? 'Back to Shop' : 'Back to Cart'}
        </Button>
        <h2 className="text-3xl font-bold">Order Summary</h2>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        {/* Order Items */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-zinc-200 rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-6">Items in Your Order</h3>
            <div className="space-y-4">
              {items.map(item => (
                <div key={item.productId || item.id} className="flex gap-4 p-4 border border-zinc-100 rounded-lg">
                  <img
                    src={item.productImageUrl || item.image || 'https://via.placeholder.com/400'}
                    alt={item.productName || item.name}
                    className="w-20 h-20 object-cover rounded-lg bg-zinc-100"
                  />
                  <div className="flex-1">
                    <h4 className="font-medium text-lg">{item.productName || item.name}</h4>
                    <p className="text-zinc-600 text-sm mt-1">{item.description}</p>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-zinc-500">Quantity: {item.quantity || item.qty}</span>
                      <span className="font-semibold text-lg">{formatPrice(item.totalPrice || (item.price * (item.qty || item.quantity)))}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="space-y-6">
          <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-6">Order Summary</h3>
            <div className="space-y-4">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal ({items.reduce((acc, item) => acc + (item.quantity || item.qty), 0)} items)</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Shipping</span>
                <span>{shippingCost === 0 ? 'Free' : formatPrice(shippingCost)}</span>
              </div>
              {subtotal < 1000 && (
                <div className="text-sm text-zinc-500 bg-yellow-50 p-3 rounded border border-yellow-200">
                  Add {formatPrice(1000 - subtotal)} more for free shipping!
                </div>
              )}
              <div className="border-t border-zinc-300 pt-4 flex justify-between font-bold text-xl">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>
          </div>

          <Button
            onClick={handlePlaceOrder}
            disabled={loading || hasSampleItems}
            className="w-full py-4 text-lg"
          >
            {loading ? 'Placing Order...' : hasSampleItems ? 'Samples Cannot Be Ordered' : 'Place Order'}
          </Button>
          {hasSampleItems && (
            <p className="text-center text-sm text-zinc-500">
              Remove sample products from your cart to order database products.
            </p>
          )}

          <div className="text-center text-sm text-zinc-500">
            By placing your order, you agree to our Terms of Service and Privacy Policy
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;