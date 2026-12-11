import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT token if present in localStorage or sessionStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('firstcry_token') || sessionStorage.getItem('firstcry_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const url = error.config?.url || '';
      const isAuthCall = url.includes('/auth/login') || url.includes('/auth/register');
      if (!isAuthCall && (localStorage.getItem('firstcry_token') || sessionStorage.getItem('firstcry_token'))) {
        localStorage.removeItem('firstcry_token');
        localStorage.removeItem('firstcry_user');
        sessionStorage.removeItem('firstcry_token');
        sessionStorage.removeItem('firstcry_user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
