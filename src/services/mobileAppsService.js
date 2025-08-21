import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_VENDOR_API_URL || 'http://localhost:8091/api/vendor';

const mobileAppsApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
mobileAppsApi.interceptors.request.use(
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

// Add response interceptor for error handling
mobileAppsApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

const mobileAppsService = {
  // Get mobile apps for a specific user
  async getUserMobileApps(createdByUserId) {
    try {
      const response = await mobileAppsApi.get(`/mobile-apps/user/${createdByUserId}`);
      console.log('getUserMobileApps API Response:', response.data);
      
      // Handle ApiResponse wrapper - extract the data field
      if (response.data && response.data.data) {
        return response.data.data; // Return the actual mobile apps array
      } else if (response.data) {
        return response.data; // Fallback if no wrapper
      } else {
        return []; // Return empty array if no data
      }
    } catch (error) {
      throw error;
    }
  },

  // Get mobile apps for current user (will use user ID from auth context)
  async getCurrentUserMobileApps(userId = null) {
    try {
      let targetUserId = userId;
      
      if (!targetUserId) {
        // Get user ID from localStorage
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        console.log('Raw localStorage user data:', localStorage.getItem('user'));
        console.log('Parsed user object:', user);
        console.log('User ID from localStorage:', user.userId);
        targetUserId = user.userId;
      }
      
      if (!targetUserId) {
        console.log('Final targetUserId is still null/undefined');
        throw new Error('User ID not found');
      }
      
      console.log('Making API call with user ID:', targetUserId);
      console.log('Full API URL:', `${mobileAppsApi.defaults.baseURL}/mobile-apps/user/${targetUserId}`);
      const response = await mobileAppsApi.get(`/mobile-apps/user/${targetUserId}`);
      console.log('API Response:', response.data);
      
      // Handle ApiResponse wrapper - extract the data field
      if (response.data && response.data.data) {
        return response.data.data; // Return the actual mobile apps array
      } else if (response.data) {
        return response.data; // Fallback if no wrapper
      } else {
        return []; // Return empty array if no data
      }
    } catch (error) {
      throw error;
    }
  },

  // Update mobile app
  async updateMobileApp(appId, appData) {
    try {
      const response = await mobileAppsApi.put(`/mobile-apps/${appId}`, appData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete mobile app
  async deleteMobileApp(appId) {
    try {
      const response = await mobileAppsApi.delete(`/mobile-apps/${appId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async createMobileApp(appData) {
    try {
      const response = await mobileAppsApi.post('/mobile-apps', appData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  async updateMobileApp(appData) {
    try {
      const response = await mobileAppsApi.put(`/mobile-apps/${appData.id}`, appData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default mobileAppsService;
