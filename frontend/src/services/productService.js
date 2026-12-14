import { API_ENDPOINTS, apiCall, apiPost, apiPut, apiPatch, apiDelete } from '../utils/api.js';

// Product API functions
export const productService = {
  // Get all products
  getAllProducts: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${API_ENDPOINTS.PRODUCTS}?${queryString}` : API_ENDPOINTS.PRODUCTS;
    return await apiCall(url);
  },

  // Get product by ID
  getProductById: async (id) => {
    return await apiCall(API_ENDPOINTS.PRODUCT_BY_ID(id));
  },

  // Create new product (Admin only)
  createProduct: async (productData) => {
    return await apiPost(`${API_ENDPOINTS.ADMIN}/Products/AddProduct`, productData);
  },

  // Update product (Admin only)
  updateProduct: async (id, productData) => {
    const requestBody = {
      productId: id,
      name: productData.name,
      description: productData.description,
      price: productData.price,
      stockQuantity: productData.stockQuantity,
      category: productData.category,
      imageUrl: productData.imageUrl,
      status: productData.status || 'ACTIVE'
    };
    return await apiPatch(`${API_ENDPOINTS.ADMIN}/Products/EditProduct`, requestBody);
  },

  // Delete product (Admin only)
  deleteProduct: async (id) => {
    return await apiDelete(`${API_ENDPOINTS.ADMIN}/Products?id=${id}`);
  },

  // Get products by category
  getProductsByCategory: async (category) => {
    return await apiCall(`${API_ENDPOINTS.PRODUCTS}/category/${category}`);
  },

  // Search products
  searchProducts: async (query) => {
    return await apiCall(`${API_ENDPOINTS.PRODUCTS}/search?q=${encodeURIComponent(query)}`);
  },
};