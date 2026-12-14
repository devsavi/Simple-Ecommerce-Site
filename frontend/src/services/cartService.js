import { API_ENDPOINTS, apiCall, apiPost, apiPut, apiPatch, apiDelete } from '../utils/api.js';

// Cart API functions
export const cartService = {
  // Get user's cart items
  getCartItems: async () => {
    return await apiCall(API_ENDPOINTS.CART_ITEMS);
  },

  // Add item to cart
  addToCart: async (productId, quantity = 1) => {
    return await apiPost(API_ENDPOINTS.CART_ADD_ITEM, { productId, quantity });
  },

  // Update cart item quantity
  updateCartItem: async (productId, quantity) => {
    return await apiPatch(API_ENDPOINTS.CART_UPDATE_ITEM, { productId, quantity });
  },

  // Remove item from cart
  removeFromCart: async (productId) => {
    return await apiDelete(`${API_ENDPOINTS.CART_REMOVE_ITEM}/${productId}`);
  },

  // Clear entire cart
  clearCart: async () => {
    return await apiDelete(API_ENDPOINTS.CART_CLEAR);
  },

  // Get cart total
  getCartTotal: async () => {
    return await apiCall(`${API_ENDPOINTS.CART}/total`);
  },
};