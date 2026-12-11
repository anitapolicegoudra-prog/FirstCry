import api from './api';

export const cartService = {
  getCart: async (userId) => {
    const res = await api.get(`/cart/${userId}`);
    return res.data;
  },

  addItem: async (userId, itemData) => {
    const res = await api.post(`/cart/${userId}/items`, itemData);
    return res.data;
  },

  updateQuantity: async (userId, itemId, quantity) => {
    const res = await api.put(`/cart/${userId}/items/${itemId}`, { quantity });
    return res.data;
  },

  removeItem: async (userId, itemId) => {
    const res = await api.delete(`/cart/${userId}/items/${itemId}`);
    return res.data;
  },

  clearCart: async (userId) => {
    const res = await api.delete(`/cart/${userId}/clear`);
    return res.data;
  }
};
