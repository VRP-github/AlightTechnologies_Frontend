import axios from 'axios';
import { apiUrl } from './apiConfig';

const API_URL = apiUrl('/auth/');

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const tokens = JSON.parse(localStorage.getItem('tokens'));
    if (tokens?.access) {
      config.headers.Authorization = `Bearer ${tokens.access}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const tokens = JSON.parse(localStorage.getItem('tokens'));
      if (tokens?.refresh) {
        try {
          const response = await axios.post(`${API_URL}token/refresh/`, {
            refresh: tokens.refresh,
          });
          
          const newTokens = {
            access: response.data.access,
            refresh: tokens.refresh,
          };
          
          localStorage.setItem('tokens', JSON.stringify(newTokens));
          originalRequest.headers.Authorization = `Bearer ${response.data.access}`;
          
          return api(originalRequest);
        } catch (err) {
          localStorage.removeItem('tokens');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
      }
    }
    
    return Promise.reject(error);
  }
);

export const authService = {
  register: async (userData) => {
    const response = await api.post('register/', userData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await api.post('login/', credentials);
    return response.data;
  },

  logout: async (refreshToken) => {
    const response = await api.post('logout/', { refresh_token: refreshToken });
    return response.data;
  },

  forgotPassword: async (email) => {
    const response = await api.post('forgot-password/', { email });
    return response.data;
  },

  resetPassword: async (userId, token, newPassword) => {
    const response = await api.post(`reset-password/${userId}/${token}/`, {
      new_password: newPassword,
      confirm_password: newPassword,
    });
    return response.data;
  },

  getUserProfile: async () => {
    const response = await api.get('profile/');
    return response.data;
  },
};

export default api;
