import React, { useState, useEffect } from 'react';
import Button from '../ui/Button';
import { formatPrice } from '../../utils/helpers';
import { orderService } from '../../services/orderService';
import { apiCall, API_ENDPOINTS } from '../../utils/api';

const UserProfile = ({ user, navigate }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [errorOrders, setErrorOrders] = useState('');
  const [activeTab, setActiveTab] = useState('profile');

  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const ordersData = await orderService.getUserOrders();
      setOrders(ordersData);
    } catch (err) {
      setErrorOrders('Failed to load orders');
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const profileData = await apiCall(API_ENDPOINTS.USER_PROFILE);
        setProfile(profileData);
      } catch (err) {
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchProfile();
    }
  }, [user]);

  useEffect(() => {
    if (activeTab === 'orders' && user) {
      fetchOrders();
    }
  }, [activeTab, user]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-zinc-900 mx-auto mb-4"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <Button onClick={() => navigate('/')}>Go Home</Button>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <p className="text-zinc-500 mb-4">No profile data available</p>
          <Button onClick={() => navigate('/')}>Go Home</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] bg-zinc-50 py-12">
      <div className="max-w-4xl mx-auto px-6">
        <h1 className="text-3xl font-bold mb-8 text-center">My Account</h1>

        {/* Tabs */}
        <div className="flex border-b border-zinc-200 mb-8">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-6 py-3 font-medium ${activeTab === 'profile' ? 'border-b-2 border-zinc-900 text-zinc-900' : 'text-zinc-500 hover:text-zinc-700'}`}
          >
            My Profile
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-6 py-3 font-medium ${activeTab === 'orders' ? 'border-b-2 border-zinc-900 text-zinc-900' : 'text-zinc-500 hover:text-zinc-700'}`}
          >
            My Orders
          </button>
        </div>

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <>
              {loading && (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-zinc-900 mx-auto mb-4"></div>
                  <p>Loading profile...</p>
                </div>
              )}

              {error && (
                <div className="text-center py-12">
                  <p className="text-red-500 mb-4">{error}</p>
                  <Button onClick={() => navigate('/')}>Go Home</Button>
                </div>
              )}

              {!loading && !error && profile && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-2">Username</label>
                      <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{profile.username}</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-2">Email</label>
                      <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{profile.email}</p>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-zinc-700 mb-2">Full Name</label>
                      <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{profile.fullName}</p>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-zinc-700 mb-2">Address</label>
                      <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{profile.address}</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-2">Phone Number</label>
                      <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border">{profile.phoneNumber}</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-2">Status</label>
                      <p className="text-zinc-900 bg-zinc-50 px-4 py-2 rounded border capitalize">{profile.status}</p>
                    </div>
                  </div>

                  <div className="flex justify-center pt-6">
                    <Button onClick={() => navigate('/')}>Continue Shopping</Button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <>
              {loadingOrders && (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-zinc-900 mx-auto mb-4"></div>
                  <p>Loading orders...</p>
                </div>
              )}

              {errorOrders && (
                <div className="text-center py-12">
                  <p className="text-red-500 mb-4">{errorOrders}</p>
                  <Button onClick={() => setActiveTab('profile')}>Go to Profile</Button>
                </div>
              )}

              {!loadingOrders && !errorOrders && (
                <div className="space-y-6">
                  {orders.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-zinc-500 mb-4">No orders found</p>
                      <Button onClick={() => navigate('/shop')}>Start Shopping</Button>
                    </div>
                  ) : (
                    orders.map((order, index) => (
                      <div key={order.orderId} className="border border-zinc-200 rounded-lg p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-lg font-semibold">Order {index + 1}</h3>
                            <p className="text-zinc-500 text-sm">
                              {new Date(order.orderDate).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold">{formatPrice(order.totalAmount)}</p>
                            <p className={`text-sm capitalize ${order.status === 'PENDING' ? 'text-yellow-600' : 'text-green-600'}`}>
                              {order.status}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-2">
                          {order.items.map(item => (
                            <div key={item.productId} className="flex justify-between text-sm">
                              <span>{item.productName} (x{item.quantity})</span>
                              <span>{formatPrice(item.totalPrice)}</span>
                            </div>
                          ))}
                        </div>

                        {order.status === 'PENDING' && (
                          <div className="mt-4">
                            <Button 
                              onClick={() => navigate('/checkout', { state: { order: order } })}
                              className="w-full"
                            >
                              Pay Now
                            </Button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          )}
      </div>
    </div>
  );
};

export default UserProfile;