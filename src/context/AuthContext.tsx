'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter, usePathname } from 'next/navigation';

const AuthContext = createContext(null);
// віві
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
});
// dssdd
// Automatically inject JWT Token to all API Requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const fetchCurrentUser = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      const response = await api.get('/auth/me');
      setUser(response.data);
    } catch (error) {
      console.error('Authentication check failed:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  // Route-based Route Guard logic
  useEffect(() => {
    if (loading) return;

    const token = localStorage.getItem('token');
    if (!token && pathname !== '/login') {
      router.push('/login');
    } else if (token && pathname === '/login') {
      router.push('/');
    } else if (user) {
      // Role-based protection
      if (user.role === 1) {
        // Admin routes
        const clientOnlyRoutes = ['/my-machines', '/balance-add', '/payment-success'];
        if (clientOnlyRoutes.includes(pathname)) {
          router.push('/');
        }
      } else {
        // Client routes
        const adminOnlyRoutes = ['/admin', '/users', '/clients', '/sms', '/machines', '/site'];
        if (adminOnlyRoutes.includes(pathname)) {
          router.push('/my-machines');
        }
      }
    }
  }, [user, pathname, loading]);

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, ...userData } = response.data;
      localStorage.setItem('token', token);
      setUser(userData);

      if (userData.role === 1) {
        router.push('/');
      } else {
        router.push('/my-machines');
      }
      return { success: true };
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Помилка входу. Спробуйте ще раз!';
      return { success: false, error: errorMsg };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser: fetchCurrentUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

