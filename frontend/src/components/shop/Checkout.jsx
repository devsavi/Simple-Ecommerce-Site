import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CreditCard } from 'lucide-react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { formatPrice } from '../../utils/helpers';
import { orderService } from '../../services/orderService';

const Checkout = ({ navigate, showToast, setCart, fetchProducts }) => {
  const location = useLocation();
  const order = location.state?.order;
  const [formData, setFormData] = useState({ name: '', address: '', city: '', province: '', zip: '', card: '' });
  const [loading, setLoading] = useState(false);

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center py-20 bg-zinc-50 rounded-lg">
          <p className="text-zinc-500">No order found. Please go back and place an order.</p>
          <Button onClick={() => navigate('/cart')} className="mt-4">Back to Cart</Button>
        </div>
      </div>
    );
  }

  const subtotal = order.totalAmount;
  const shippingCost = subtotal < 1000 ? 25 : 0;
  const total = subtotal + shippingCost;

  const formatCardNumber = (value) => {
    // Remove all non-digits
    const digitsOnly = value.replace(/\D/g, '');
    // Limit to 16 digits
    const limitedDigits = digitsOnly.slice(0, 16);
    // Add spaces every 4 digits
    return limitedDigits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const handleCardNumberChange = (e) => {
    const formatted = formatCardNumber(e.target.value);
    setFormData({...formData, card: formatted});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const paymentRequest = {
        orderId: order.orderId,
        paymentMethod: 'CREDIT_CARD',
        amount: total,
        fullName: formData.name,
        address: formData.address,
        city: formData.city,
        province: formData.province,
        zipCode: formData.zip,
      };
      
      await orderService.processPayment(paymentRequest);
      
      // Refetch products to update stock quantities
      if (fetchProducts) {
        await fetchProducts();
      }
      
      // Clear cart and show success
      setCart([]);
      localStorage.removeItem('loopcart_cart');
      showToast('Payment successful!', 'success');
      navigate('/order-success');
    } catch (error) {
      showToast(error.message || 'Payment failed', 'danger');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
       <h2 className="text-3xl font-bold mb-8 text-center">Checkout</h2>
       <div className="grid md:grid-cols-2 gap-12">
          <form onSubmit={handleSubmit} className="space-y-6">
             <div>
                <h3 className="text-lg font-semibold mb-4">Shipping Details</h3>
                <Input label="Full Name" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                <Input label="Address" required value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                <div className="grid grid-cols-2 gap-4">
                  <Input label="City" required value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
                  <Input label="Province" required value={formData.province} onChange={e => setFormData({...formData, province: e.target.value})} />
                </div>
                <Input label="Zip Code" required value={formData.zip} onChange={e => setFormData({...formData, zip: e.target.value})} />
             </div>
             
             <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><CreditCard size={18}/> Payment</h3>
                <div className="bg-zinc-50 p-4 border border-zinc-200 mb-4 rounded flex gap-4 items-center">
                  <div className="h-4 w-4 rounded-full border-4 border-black bg-white"></div>
                  <span className="font-medium">Credit Card</span>
                </div>
                <Input label="Card Number" placeholder="0000 0000 0000 0000" required value={formData.card} onChange={handleCardNumberChange} />
             </div>

             <Button type="submit" className="w-full py-4 text-lg" disabled={loading || !order.items || order.items.length === 0}>
                {loading ? 'Processing Payment...' : `Pay ${formatPrice(total)}`}
             </Button>
          </form>

          <div className="bg-zinc-50 p-8 h-fit">
            <h3 className="text-lg font-semibold mb-4">Order Summary</h3>
            <div className="space-y-4 mb-4">
              {order.items.map(item => (
                <div key={item.productId} className="flex justify-between text-sm">
                  <span>{item.productName} (x{item.quantity})</span>
                  <span>{formatPrice(item.totalPrice)}</span>
                </div>
              ))}
            </div>
            <div className="space-y-2 text-sm mb-4 border-t border-zinc-200 pt-4">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal</span>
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
            </div>
            <div className="border-t border-zinc-200 pt-4 flex justify-between font-bold">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>
       </div>
    </div>
  );
};

export default Checkout;
