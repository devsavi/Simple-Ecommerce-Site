import React from 'react';
import { CheckCircle } from 'lucide-react';
import Button from '../ui/Button';

const OrderSuccess = ({ navigate }) => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
    <CheckCircle size={64} className="text-green-500 mb-6" />
    <h1 className="text-4xl font-bold mb-4">Order Confirmed!</h1>
    <p className="text-zinc-600 mb-8 max-w-md">Thank you for your purchase. We have received your order and are getting it ready to be shipped.</p>
    <Button onClick={() => navigate('/shop')}>Continue Shopping</Button>
  </div>
);

export default OrderSuccess;
