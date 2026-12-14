import { API_ENDPOINTS, apiPost } from '../utils/api.js';

// Authentication API functions
export const authService = {
  // Login user
  login: async (usernameOrEmail, password) => {
    const response = await apiPost(API_ENDPOINTS.LOGIN, { usernameOrEmail, password });

    // Store token if login successful
    if (response.token) {
      localStorage.setItem('authToken', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
    }

    return response;
  },

  // Register new user
  register: async (userData) => {
    const response = await apiPost(API_ENDPOINTS.REGISTER, userData);

    // Store token if registration successful
    if (response.token) {
      localStorage.setItem('authToken', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
    }

    return response;
  },

  // Get user profile
  getProfile: async () => {
    return await fetch(API_ENDPOINTS.USER_PROFILE, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
    }).then(res => res.json());
  },

  // Logout user
  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem('authToken');
  },

  // Send OTP for email verification
  sendOtp: async (email) => {
    return await apiPost(API_ENDPOINTS.SEND_OTP, { email });
  },

  // Verify OTP
  verifyOtp: async (email, otp) => {
    return await apiPost(API_ENDPOINTS.VERIFY_OTP, { email, otp });
  },

  // Register new user with full details
  registerNewUser: async (userData) => {
    return await apiPost(API_ENDPOINTS.REGISTER_NEW_USER, userData);
  },

  // Get current user
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },
};