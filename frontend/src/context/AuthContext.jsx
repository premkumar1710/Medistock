import React, { createContext, useContext, useState, useEffect } from 'react';
const { api } = await import('../services/api'); // Dynamic import to prevent race conditions or load errors
// Actually, simple static import is fine:
import { api as apiStatic } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if user is logged in on refresh
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('medistock_token');
      if (token) {
        try {
          const profile = await apiStatic.auth.getProfile();
          setUser(profile);
        } catch (error) {
          console.error('Auto-auth verification failed, logging out:', error);
          localStorage.removeItem('medistock_token');
          setUser(null);
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await apiStatic.auth.login(email, password);
      localStorage.setItem('medistock_token', data.token);
      setUser(data.user);
      return data.user;
    } catch (error) {
      setUser(null);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('medistock_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAuthenticated: !!user }}>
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
