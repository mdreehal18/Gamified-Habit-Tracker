import React, { createContext, useContext, useState, useEffect } from 'react';
import apiService from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('habitflow_token');
    if (token) {
      apiService.getMe()
        .then(u => setUser(u))
        .catch(() => localStorage.removeItem('habitflow_token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const data = await apiService.login({ email, password });
    localStorage.setItem('habitflow_token', data.token);
    setUser(data.user);
    return data;
  };

  const register = async (formData) => {
    const data = await apiService.register(formData);
    localStorage.setItem('habitflow_token', data.token);
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('habitflow_token');
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const u = await apiService.getMe();
      setUser(u);
    } catch (e) {}
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
