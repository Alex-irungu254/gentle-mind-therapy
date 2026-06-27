import React, { createContext, useEffect, useState } from 'react';
import API from '../api';

export const AuthContext = createContext(null);

const getStoredToken = () => {
  try {
    return localStorage.getItem('gmt_token');
  } catch {
    return null;
  }
};

const getStoredUser = () => {
  try {
    const json = localStorage.getItem('gmt_user');
    return json ? JSON.parse(json) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getStoredUser());
  const [token, setToken] = useState(getStoredToken());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      localStorage.setItem('gmt_token', token);
    } else {
      localStorage.removeItem('gmt_token');
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('gmt_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('gmt_user');
    }
  }, [user]);

  const login = async ({ email, password }) => {
    setLoading(true);
    try {
      const res = await API.post('/auth/login/', { email, password });
      setUser(res.data.user);
      setToken(res.data.token);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.detail || 'Login failed.' };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await API.post('/auth/logout/');
    } catch {
      // ignore network errors
    }
    setToken(null);
    setUser(null);
    setLoading(false);
  };

  const updateProfile = async (profileData) => {
    setLoading(true);
    try {
      const res = await API.put('/auth/profile/', profileData);
      setUser(res.data);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data || 'Update failed.' };
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (payload) => {
    setLoading(true);
    try {
      const res = await API.post('/auth/change-password/', payload);
      return { success: true, message: res.data.detail };
    } catch (err) {
      return { success: false, error: err.response?.data || 'Password update failed.' };
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, updateProfile, changePassword, setUser, setToken }}>
      {children}
    </AuthContext.Provider>
  );
};
