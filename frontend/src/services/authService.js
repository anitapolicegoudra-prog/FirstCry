import api from './api';

export const authService = {
  login: async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    return res.data;
  },

  register: async (userData) => {
    const res = await api.post('/auth/register', userData);
    return res.data;
  },

  getCurrentUser: async () => {
    const res = await api.get('/auth/me');
    return res.data;
  },

  updateProfile: async (userData) => {
    const res = await api.put('/auth/profile', userData);
    return res.data;
  },

  changePassword: async (currentPassword, newPassword, confirmPassword) => {
    const res = await api.put('/auth/change-password', {
      currentPassword,
      newPassword,
      confirmPassword,
    });
    return res.data;
  },

  forgotPassword: async (email) => {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  },

  verifyResetToken: async (token) => {
    const res = await api.get('/auth/verify-reset-token', { params: { token } });
    return res.data;
  },

  resetPassword: async (token, newPassword, confirmPassword) => {
    const res = await api.post('/auth/reset-password', { token, newPassword, confirmPassword });
    return res.data;
  },

  getAllUsers: async () => {
    const res = await api.get('/auth/admin/users');
    return res.data;
  },

  updateUserRole: async (userId, role) => {
    const res = await api.put(`/auth/admin/users/${userId}/role`, { role });
    return res.data;
  },

  deleteUser: async (userId) => {
    const res = await api.delete(`/auth/admin/users/${userId}`);
    return res.data;
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      // Ignore
    }
    localStorage.removeItem('firstcry_token');
    localStorage.removeItem('firstcry_user');
    sessionStorage.removeItem('firstcry_token');
    sessionStorage.removeItem('firstcry_user');
  }
};
