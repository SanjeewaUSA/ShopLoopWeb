import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8090/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const response = await api.post('/auth/refresh', {}, {
            headers: { Authorization: `Bearer ${refreshToken}` }
          });

                  if (response.data.accessToken) {
          localStorage.setItem('token', response.data.accessToken);
          localStorage.setItem('refreshToken', response.data.refreshToken);
          
          // Retry the original request with new token
          originalRequest.headers.Authorization = `Bearer ${response.data.accessToken}`;
            return api(originalRequest);
          }
        } catch (refreshError) {
          // Refresh failed, redirect to login
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
        }
      }
    }

    return Promise.reject(error);
  }
);

export const authService = {
  // Login with email and password
  async login(credentials) {
    try {
      const response = await api.post('/auth/login', credentials);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Register new user
  async register(userData) {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Validate JWT token
  async validateToken(token) {
    try {
      const response = await api.post('/auth/validate', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      return false;
    }
  },

  // Refresh JWT token
  async refreshToken(refreshToken) {
    try {
      const response = await api.post('/auth/refresh', {}, {
        headers: { Authorization: `Bearer ${refreshToken}` }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Logout user
  async logout(token) {
    try {
      const response = await api.post('/auth/logout', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      // Even if logout fails on backend, we should clear local storage
      console.error('Logout error:', error);
    }
  },

  // Change password (assumed endpoint)
  async changePassword(passwordData) {
    try {
      // Map the frontend field names to backend expected field names
      const backendData = {
        password: passwordData.newPassword,
        confirmPassword: passwordData.confirmNewPassword
      };
      
      const response = await api.post('/auth/change-password', backendData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Forgot password (assumed endpoint)
  async forgotPassword(email) {
    try {
      const response = await api.post('/auth/forgot-password', { email });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Reset password with token (assumed endpoint)
  async resetPassword(resetData) {
    try {
      // Map the frontend field names to backend expected field names
      const backendData = {
        resetToken: resetData.token, // Backend expects 'resetToken', not 'token'
        newPassword: resetData.newPassword,
        confirmPassword: resetData.newPassword // For reset, both newPassword and confirmPassword are the same
      };
      
      const response = await api.post('/auth/reset-password', backendData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Google OAuth login endpoint
  async googleLogin(googleToken) {
    try {
      const response = await api.post('/auth/google', { token: googleToken });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

export default authService;
