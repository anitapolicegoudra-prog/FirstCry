import api from './api';

export const productService = {
  getProducts: async (params = {}) => {
    const res = await api.get('/products', { params });
    return res.data;
  },

  getProductById: async (id) => {
    const res = await api.get(`/products/${id}`);
    return res.data;
  },

  getRelatedProducts: async (id) => {
    const res = await api.get(`/products/${id}/related`);
    return res.data;
  },

  getFeaturedProducts: async () => {
    const res = await api.get('/products/featured');
    return res.data;
  },

  getTrendingProducts: async () => {
    const res = await api.get('/products/trending');
    return res.data;
  },

  getBestSellers: async () => {
    const res = await api.get('/products/bestsellers');
    return res.data;
  },

  getNewArrivals: async () => {
    const res = await api.get('/products/new-arrivals');
    return res.data;
  },

  getRecommendedProducts: async () => {
    const res = await api.get('/products/recommended');
    return res.data;
  },

  getCategories: async () => {
    const res = await api.get('/categories');
    return res.data;
  },

  createCategory: async (categoryData) => {
    const res = await api.post('/categories', categoryData);
    return res.data;
  },

  updateCategory: async (id, categoryData) => {
    const res = await api.put(`/categories/${id}`, categoryData);
    return res.data;
  },

  deleteCategory: async (id) => {
    const res = await api.delete(`/categories/${id}`);
    return res.data;
  },

  addProduct: async (productData) => {
    const res = await api.post('/products', productData);
    return res.data;
  },

  updateProduct: async (id, productData) => {
    const res = await api.put(`/products/${id}`, productData);
    return res.data;
  },

  updateStock: async (id, stockQuantity) => {
    const res = await api.patch(`/products/${id}/stock`, { stockQuantity });
    return res.data;
  },

  deleteProduct: async (id) => {
    const res = await api.delete(`/products/${id}`);
    return res.data;
  },

  getReviews: async (productId) => {
    const res = await api.get(`/products/${productId}/reviews`);
    return res.data;
  },

  getRecentReviews: async () => {
    const res = await api.get('/products/reviews/recent');
    return res.data;
  },

  addReview: async (productId, reviewData) => {
    const res = await api.post(`/products/${productId}/reviews`, reviewData);
    return res.data;
  }
};
