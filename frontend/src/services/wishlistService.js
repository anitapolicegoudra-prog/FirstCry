import api from './api';

export const wishlistService = {
  getWishlist: async (userId) => {
    const res = await api.get(`/wishlist/${userId}`);
    return res.data;
  },

  addToWishlist: async (userId, item) => {
    const res = await api.post(`/wishlist/${userId}/items`, item);
    return res.data;
  },

  removeFromWishlist: async (userId, productId) => {
    const res = await api.delete(`/wishlist/${userId}/items/${productId}`);
    return res.data;
  },

  moveToCart: async (userId, productId) => {
    const res = await api.post(`/wishlist/${userId}/items/${productId}/move-to-cart`);
    return res.data;
  }
};
