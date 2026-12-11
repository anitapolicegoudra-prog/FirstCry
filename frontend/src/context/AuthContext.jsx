import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

const getStoredUser = () => {
  const saved = localStorage.getItem('firstcry_user') || sessionStorage.getItem('firstcry_user');
  try {
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

const getStoredToken = () => localStorage.getItem('firstcry_token') || sessionStorage.getItem('firstcry_token') || null;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getStoredUser);
  const [token, setToken] = useState(getStoredToken);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyUser = async () => {
      if (token) {
        try {
          const res = await authService.getCurrentUser();
          if (res.success && res.data) {
            setUser(res.data);
            const storage = localStorage.getItem('firstcry_token') ? localStorage : sessionStorage;
            storage.setItem('firstcry_user', JSON.stringify(res.data));
          }
        } catch (err) {
          console.error('Token verification failed', err);
          logout();
        }
      }
      setLoading(false);
    };

    verifyUser();
  }, [token]);

  const persistSession = (authData, rememberMe = true) => {
    const target = rememberMe ? localStorage : sessionStorage;
    const other = rememberMe ? sessionStorage : localStorage;
    other.removeItem('firstcry_token');
    other.removeItem('firstcry_user');
    target.setItem('firstcry_token', authData.token);
    target.setItem('firstcry_user', JSON.stringify(authData));
  };

  const login = async (email, password, rememberMe = true) => {
    const res = await authService.login(email, password);
    if (res.success && res.data) {
      const authData = res.data;
      setToken(authData.token);
      setUser(authData);
      persistSession(authData, rememberMe);
      return { success: true, data: authData };
    }
    return { success: false, message: res.message || 'Login failed' };
  };

  const register = async (userData) => {
    const res = await authService.register(userData);
    if (res.success && res.data) {
      const authData = res.data;
      setToken(authData.token);
      setUser(authData);
      persistSession(authData, true);
      return { success: true, data: authData };
    }
    return { success: false, message: res.message || 'Registration failed' };
  };

  const logout = () => {
    authService.logout();
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (userData) => {
    const res = await authService.updateProfile(userData);
    if (res.success && res.data) {
      const updated = { ...user, ...res.data };
      setUser(updated);
      const storage = localStorage.getItem('firstcry_token') ? localStorage : sessionStorage;
      storage.setItem('firstcry_user', JSON.stringify(updated));
      return { success: true, data: updated };
    }
    return { success: false, message: res.message };
  };

  const isAdmin = user?.role === 'ROLE_ADMIN';
  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isAdmin,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
