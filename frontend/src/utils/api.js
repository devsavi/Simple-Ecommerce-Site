// API Configuration
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api').replace(/\/+$/, '');

export const API_ENDPOINTS = {
  // Products
  PRODUCTS: `${API_BASE_URL}/Products`,
  PRODUCT_BY_ID: (id) => `${API_BASE_URL}/Products/${id}`,

  // Categories
  CATEGORIES: `${API_BASE_URL}/categories`,

  // Cart
  CART: `${API_BASE_URL}/cart`,
  CART_ADD_ITEM: `${API_BASE_URL}/Cart/AddItem`,
  CART_UPDATE_ITEM: `${API_BASE_URL}/Cart/UpdateItem`,
  CART_REMOVE_ITEM: `${API_BASE_URL}/Cart/RemoveItem`,
  CART_CLEAR: `${API_BASE_URL}/Cart/Clear`,
  CART_ITEMS: `${API_BASE_URL}/Cart/Items`,
  CART_ITEM: (id) => `${API_BASE_URL}/cart/${id}`,

  // Orders
  ORDERS: `${API_BASE_URL}/Order/Orders`,
  ORDER_BY_ID: (id) => `${API_BASE_URL}/Order/Orders/${id}`,
  ORDER_CREATE_FROM_CART: `${API_BASE_URL}/Order/CreateFromCart`,
  ORDER_CREATE_DIRECT: `${API_BASE_URL}/Order/CreateDirect`,

  // Payments
  PAYMENT_PROCESS: `${API_BASE_URL}/Payment/Process`,
  PAYMENTS: `${API_BASE_URL}/Payment/Payments`,
  PAYMENT_BY_ID: (id) => `${API_BASE_URL}/Payment/Payments/${id}`,

  // Users/Auth
  LOGIN: `${API_BASE_URL}/auth/login`,
  REGISTER: `${API_BASE_URL}/auth/register`,
  USER_PROFILE: `${API_BASE_URL}/User/Profile`,

  // Email Verification
  SEND_OTP: `${API_BASE_URL}/EmailVerification/SendOtp`,
  VERIFY_OTP: `${API_BASE_URL}/EmailVerification/VerifyOtp`,

  // User Registration
  REGISTER_NEW_USER: `${API_BASE_URL}/Register/NewUser`,

  // Authentication
  LOGIN: `${API_BASE_URL}/Authentication/Login`,

  // Admin
  ADMIN: `${API_BASE_URL}/Admin`,
  ADMIN_USERS: `${API_BASE_URL}/Admin/Users`,
  ADMIN_ALL_ORDERS: `${API_BASE_URL}/Admin/AllOrders`,
  ADMIN_PAYMENT_DETAILS: (orderId) => `${API_BASE_URL}/Admin/PaymentDetails?orderId=${orderId}`,
  ADMIN_DELETE_USER: (userId) => `${API_BASE_URL}/Admin/Users/Delete?id=${userId}`,
  ADMIN_MARK_CONFIRMED: `${API_BASE_URL}/Admin/Orders/MarkConfirmed`,
  ADMIN_MARK_SHIPPED: `${API_BASE_URL}/Admin/Orders/MarkShipped`,
  ADMIN_MARK_DELIVERED: `${API_BASE_URL}/Admin/Orders/MarkDelivered`,
  ADMIN_CREATE_USER: `${API_BASE_URL}/Admin/Users/Create`,

  // Contact
  CONTACT: `${API_BASE_URL}/Contact`,

  // Newsletter
  NEWSLETTER_SUBSCRIBE: `${API_BASE_URL}/Newsletter/Subscribe`,

  // Admin Contact Messages
  ADMIN_CONTACT_MESSAGES: `${API_BASE_URL}/Admin/ContactMessages`,
  ADMIN_SEND_CONTACT_REPLY: `${API_BASE_URL}/Admin/SendMail/ContactSubmitters`,

  // Admin News
  ADMIN_SEND_NEWS: `${API_BASE_URL}/Admin/SendMail/NewsSubscribers`,
};

// Common API headers
export const getAuthHeaders = () => {
  const token = localStorage.getItem('authToken');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
  };
};

// Generic API call functions
export const apiCall = async (url, options = {}) => {
  try {
    const response = await fetch(url, {
      headers: getAuthHeaders(),
      ...options,
    });

    if (!response.ok) {
      // Handle 401 Unauthorized - clear auth data and redirect to login
      if (response.status === 401) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        // Redirect to login page
        window.location.href = '/login';
        throw new Error('Session expired. Please login again.');
      }
      
      const errorText = await response.text();
      throw new Error(errorText || `API call failed: ${response.status} ${response.statusText}`);
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    } else {
      return await response.text();
    }
  } catch (error) {
    console.error('API call error:', error);
    throw error;
  }
};

export const apiPost = (url, data) => apiCall(url, {
  method: 'POST',
  body: JSON.stringify(data),
});

export const apiPut = (url, data) => apiCall(url, {
  method: 'PUT',
  body: JSON.stringify(data),
});

export const apiPatch = (url, data) => apiCall(url, {
  method: 'PATCH',
  body: JSON.stringify(data),
});

export const apiDelete = (url) => apiCall(url, {
  method: 'DELETE',
});

export default API_BASE_URL;