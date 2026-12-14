import { API_ENDPOINTS, apiCall, apiPost } from '../utils/api.js';

// Order API functions
export const orderService = {
  // Get user's orders
  getUserOrders: async () => {
    return await apiCall(API_ENDPOINTS.ORDERS);
  },

  // Get order by ID
  getOrderById: async (id) => {
    return await apiCall(API_ENDPOINTS.ORDER_BY_ID(id));
  },

  // Create order from cart
  createOrderFromCart: async () => {
    return await apiCall(API_ENDPOINTS.ORDER_CREATE_FROM_CART, { method: 'POST' });
  },

  // Create direct order
  createDirectOrder: async (request) => {
    return await apiPost(API_ENDPOINTS.ORDER_CREATE_DIRECT, request);
  },

  // Process payment
  processPayment: async (paymentRequest) => {
    return await apiPost(API_ENDPOINTS.PAYMENT_PROCESS, paymentRequest);
  },

  // Get all orders (Admin only)
  getAllOrders: async () => {
    return await apiCall(`${API_ENDPOINTS.ADMIN_ORDERS}`);
  },

  // Update order status (Admin only)
  updateOrderStatus: async (id, status) => {
    return await apiCall(API_ENDPOINTS.ORDER_BY_ID(id), {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  // Cancel order
  cancelOrder: async (id) => {
    return await apiCall(API_ENDPOINTS.ORDER_BY_ID(id), {
      method: 'PATCH',
      body: JSON.stringify({ status: 'CANCELLED' }),
    });
  },
};