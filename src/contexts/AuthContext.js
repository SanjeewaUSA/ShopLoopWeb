import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [refreshToken, setRefreshToken] = useState(localStorage.getItem('refreshToken'));

  // Check if user is authenticated on app load
  useEffect(() => {
    const checkAuth = async () => {
      if (token) {
        try {
          const isValid = await authService.validateToken(token);
          if (isValid) {
            setIsAuthenticated(true);
            // You might want to fetch user details here
            setUser({ token, userId: null }); // Placeholder user object
          } else {
            // Token is invalid, try to refresh
            if (refreshToken) {
              await handleRefreshToken();
            } else {
              logout();
            }
          }
        } catch (error) {
          console.error('Token validation error:', error);
          logout();
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const handleRefreshToken = async () => {
    try {
      const response = await authService.refreshToken(refreshToken);
      if (response.accessToken) {
        setToken(response.accessToken);
        setRefreshToken(response.refreshToken);
        localStorage.setItem('token', response.accessToken);
        localStorage.setItem('refreshToken', response.refreshToken);
        setIsAuthenticated(true);
        const userData = { 
          token: response.accessToken,
          email: response.email,
          role: response.role,
          userId: response.userId
        };
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
      } else {
        logout();
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      logout();
    }
  };

  const login = async (credentials) => {
    try {
      setLoading(true);
      
      let response;
      
      // Check if it's a Google login
      if (credentials.googleToken) {
        response = await authService.googleLogin(credentials.googleToken);
      } else {
        // Regular email/password login
        response = await authService.login(credentials);
      }
      
      // Check if response has accessToken (your backend field name)
      if (response && response.accessToken) {
        setToken(response.accessToken);
        setRefreshToken(response.refreshToken);
        localStorage.setItem('token', response.accessToken);
        localStorage.setItem('refreshToken', response.refreshToken);
        setIsAuthenticated(true);
        const userData = { 
          token: response.accessToken,
          email: response.email,
          role: response.role,
          userId: response.userId
        };
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        
        const successMessage = credentials.googleToken ? 'Google login successful!' : 'Login successful!';
        toast.success(successMessage);
        return { success: true };
      } else {
        console.log('No accessToken found in response:', response);
        const errorMessage = credentials.googleToken ? 'Google login failed. Please try again.' : 'Login failed. Please check your credentials.';
        toast.error(errorMessage);
        return { success: false, error: 'Invalid credentials' };
      }
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage = error.response?.data?.message || 'Login failed. Please try again.';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      const response = await authService.register(userData);
      
      if (response.success) {
        toast.success('Registration successful! Please login.');
        return { success: true };
      } else {
        toast.error(response.message || 'Registration failed. Please try again.');
        return { success: false, error: response.message };
      }
    } catch (error) {
      console.error('Registration error:', error);
      const errorMessage = error.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      if (token) {
        await authService.logout(token);
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setToken(null);
      setRefreshToken(null);
      setUser(null);
      setIsAuthenticated(false);
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      toast.success('Logged out successfully');
    }
  };

  const changePassword = async (passwordData) => {
    try {
      setLoading(true);
      const response = await authService.changePassword(passwordData);
      
      if (response.success) {
        toast.success('Password changed successfully!');
        return { success: true };
      } else {
        toast.error(response.message || 'Password change failed. Please try again.');
        return { success: false, error: response.message };
      }
    } catch (error) {
      console.error('Password change error:', error);
      const errorMessage = error.response?.data?.message || 'Password change failed. Please try again.';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const forgotPassword = async (email) => {
    try {
      setLoading(true);
      const response = await authService.forgotPassword(email);
      
      if (response.success) {
        toast.success('Password reset instructions sent to your email!');
        return { success: true };
      } else {
        toast.error(response.message || 'Password reset failed. Please try again.');
        return { success: false, error: response.message };
      }
    } catch (error) {
      console.error('Forgot password error:', error);
      const errorMessage = error.response?.data?.message || 'Password reset failed. Please try again.';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    token,
    login,
    register,
    logout,
    changePassword,
    forgotPassword,
    handleRefreshToken
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
