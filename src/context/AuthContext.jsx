import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { apiUrl } from '../services/apiConfig';

const AuthContext = createContext(null);

const getApiErrorMessage = (error, fallback) => {
  const data = error.response?.data;
  if (typeof data?.detail === 'string') return data.detail;
  if (typeof data?.error === 'string') return data.error;
  if (data && typeof data === 'object') {
    const messages = Object.entries(data).flatMap(([field, value]) => {
      const fieldMessages = Array.isArray(value) ? value : [value];
      return fieldMessages.filter(Boolean).map(message => `${field}: ${message}`);
    });
    if (messages.length > 0) return messages.join(' ');
  }
  return fallback;
};

const normalizeUser = (userData) => ({
  ...userData,
  firstName: userData?.firstName || userData?.first_name || '',
  lastName: userData?.lastName || userData?.last_name || '',
  displayName: userData?.displayName || userData?.display_name || [userData?.first_name, userData?.last_name].filter(Boolean).join(' '),
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [tokens, setTokens] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const storedToken = localStorage.getItem('wp_token');

    const clearStoredAuth = () => {
      localStorage.removeItem('wp_token');
      localStorage.removeItem('wp_user');
      delete axios.defaults.headers.common['Authorization'];
      setTokens(null);
      setUser(null);
    };

    if (!storedToken) {
      setLoading(false);
      return;
    }

    axios.get(apiUrl('/auth/profile/'), {
      headers: { Authorization: `Bearer ${storedToken}` },
    })
      .then((response) => {
        const authenticatedUser = normalizeUser(response.data);
        setTokens({ token: storedToken, access: storedToken });
        setUser(authenticatedUser);
        localStorage.setItem('wp_user', JSON.stringify(authenticatedUser));
        axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      })
      .catch(clearStoredAuth)
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    try {
      setError(null);

      const response = await axios.post(apiUrl('/auth/login/'), {
        email,
        password: password,
      });

      if (response.data?.tokens?.access) {
        const sessionToken = response.data.tokens.access;
        const newUser = normalizeUser(response.data.user);

        setTokens({ token: sessionToken, access: sessionToken, refresh: response.data.tokens.refresh });
        setUser(newUser);

        localStorage.setItem('wp_token', sessionToken);
        localStorage.setItem('wp_user', JSON.stringify(newUser));

        axios.defaults.headers.common['Authorization'] = `Bearer ${sessionToken}`;

        return { success: true, data: response.data };
      } else {
        return { success: false, error: "Login failed verification" };
      }

    } catch (err) {
      const errorMessage = getApiErrorMessage(err, 'Login failed');
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const register = async (userData) => {
    try {
      setError(null);
      const payload = {
        username: userData.username,
        email: userData.email,
        password: userData.password,
        confirm_password: userData.confirm_password,
        first_name: userData.first_name,
        last_name: userData.last_name
      };

      const response = await axios.post(apiUrl('/auth/register/'), payload);

      if (response.data?.user) {
        return { success: true, data: response.data };
      }

      return { success: false, error: "Registration failed without error message" };
    } catch (err) {
      const errorMessage = getApiErrorMessage(err, 'Registration failed');
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const logout = async () => {
    setTokens(null);
    setUser(null);
    localStorage.removeItem('wp_token');
    localStorage.removeItem('wp_user');
    delete axios.defaults.headers.common['Authorization'];
  };

  const updateUser = (userData) => {
    const normalizedUser = normalizeUser(userData);
    setUser(normalizedUser);
    localStorage.setItem('wp_user', JSON.stringify(normalizedUser));
  };

  const forgotPassword = async (email) => {
    try {
      setError(null);
      const response = await axios.post(apiUrl('/auth/forgot-password/'), {
        email: email
      });
      return { success: true, message: response.data.message };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to send reset email';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const value = {
    user,
    tokens,
    loading,
    error,
    login,
    register,
    logout,
    updateUser,
    forgotPassword,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
