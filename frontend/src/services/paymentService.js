import api from './api';

export const paymentService = {
  initiatePhonePe: async (orderData) => {
    const res = await api.post('/payments/phonepe/initiate', orderData);
    return res.data;
  },

  verifyPhonePeStatus: async (merchantOrderId) => {
    const res = await api.get(`/payments/phonepe/status/${merchantOrderId}`);
    return res.data;
  },

  placeCodOrder: async (orderData) => {
    const res = await api.post('/payments/cod/place-order', orderData);
    return res.data;
  },

  createRazorpayOrder: async (orderData) => {
    const res = await api.post('/payments/create-order', orderData);
    return res.data;
  },

  verifyPayment: async (verificationData) => {
    const res = await api.post('/payments/verify-payment', verificationData);
    return res.data;
  },

  getUserOrders: async (userId) => {
    const res = await api.get(`/orders/user/${userId}`);
    return res.data;
  },

  getOrderById: async (orderId) => {
    const res = await api.get(`/orders/${orderId}`);
    return res.data;
  },

  getOrderByNumber: async (orderNumber) => {
    const res = await api.get(`/orders/number/${orderNumber}`);
    return res.data;
  },

  cancelOrder: async (orderId, userId) => {
    const res = await api.post(`/orders/${orderId}/cancel`, null, { params: { userId } });
    return res.data;
  },

  getAllOrders: async () => {
    const res = await api.get('/orders/admin/all');
    return res.data;
  },

  getAllTransactions: async () => {
    const res = await api.get('/payments/admin/all');
    return res.data;
  },

  updateOrderStatus: async (orderId, status) => {
    const res = await api.put(`/orders/${orderId}/status?status=${status}`);
    return res.data;
  }
};
