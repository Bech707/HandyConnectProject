import React, { createContext, useContext, useState, useEffect } from 'react';
import ApiService from '../services/api';

// Create the Auth Context
const AuthContext = createContext();

// Custom hook to use the AuthContext
export const useAuth = () => {
  return useContext(AuthContext);
};

// AuthProvider component to manage authentication state
export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('token') ? true : false;
  });
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    return savedUser && savedToken ? JSON.parse(savedUser) : null;
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Function to switch between roles for users with multiple roles
  const switchRole = async (newRole) => {
    try {
      if (!user || !localStorage.getItem('token')) {
        throw new Error('No user logged in or missing authentication token');
      }

      if (!user.roles.includes(newRole)) {
        throw new Error('User does not have permission for this role');
      }

      console.log('Attempting to switch to role:', newRole);
      console.log('Current user:', user);
      
      const response = await ApiService.switchRole(newRole);
      console.log('Switch role response:', response);
      
      if (response.success) {
        // If there's a new token, update it
        if (response.token) {
          localStorage.setItem('token', response.token);
          ApiService.setToken(response.token);
        }
        
        // Update user in local storage and state
        const updatedUser = {
          ...user,
          currentRole: newRole
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
        
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error switching role:', error);
      if (error.message.includes('401') || error.message.includes('not found')) {
        // Clear auth state if unauthorized
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        setIsAuthenticated(false);
      }
      setError(error.message);
      return false;
    }
  };

  // Check authentication status on app load
  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');
      
        if (!token || !savedUser) {
          // No stored credentials, just set unauthenticated state
          setIsAuthenticated(false);
          setUser(null);
          setIsLoading(false);
          return;
        }

        // Set token in API service first
        ApiService.setToken(token);
        
        // Try to get current user with token
        const response = await ApiService.getCurrentUser();

        if (response.success && response.user) {
          // Update user state with fresh data
          setUser(response.user);
          setIsAuthenticated(true);
          localStorage.setItem('user', JSON.stringify(response.user));
        } else {
          // Invalid response, clear auth state
          ApiService.removeToken();
          localStorage.removeItem('user');
          setUser(null);
          setIsAuthenticated(false);
        }
        
        if (response.success && response.user) {
          // Ensure user has roles array
          if (!response.user.roles) {
            response.user.roles = ['client'];
            if (response.user.role === 'provider' || response.user.role === 'approved_provider') {
              response.user.roles.push('provider');
            }
            if (response.user.role === 'admin') {
              response.user.roles.push('admin');
            }
            console.log('Added roles array to user:', response.user.roles);
          }

          // Ensure token is set in ApiService
          const token = localStorage.getItem('token');
          if (token) {
            ApiService.setToken(token);
          }
          
          setIsAuthenticated(true);
          setUser(response.user);
          console.log('Current user state:', {
            name: response.user.name,
            roles: response.user.roles,
            currentRole: response.user.role
          });
        } else {
          // Clear invalid auth state
          ApiService.removeToken(); // Use ApiService method to remove token
          localStorage.removeItem('user');
          setIsAuthenticated(false);
          setUser(null);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        
        // Only clear auth state if it's an authentication error (401)
        if (error.response && error.response.status === 401) {
          ApiService.removeToken();
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setIsAuthenticated(false);
          setUser(null);
        }
        // For other errors, keep the current auth state
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    // Run the check immediately
    checkAuthStatus();
  }, []);

  const login = async (email, password) => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Clear any existing auth state
      ApiService.removeToken();
      localStorage.removeItem('user');
      
      const response = await ApiService.login({ email, password });
      
      if (response.success && response.token && response.user) {
        // Ensure user has roles array
        if (!response.user.roles) {
          response.user.roles = ['client'];
          if (response.user.role === 'provider' || response.user.role === 'approved_provider') {
            response.user.roles.push('provider');
          }
          if (response.user.role === 'admin') {
            response.user.roles.push('admin');
          }
        }
        
        // Save authentication data
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
        
        // Set token in ApiService
        ApiService.setToken(response.token);
        
        // Update state
        setIsAuthenticated(true);
        setUser(response.user);
        
        // Log the user state for debugging
        console.log('User logged in with roles:', {
          name: response.user.name,
          roles: response.user.roles,
          currentRole: response.user.role
        });
        
        return {
          success: true,
          role: response.user.role,
          message: response.message || 'Login successful'
        };
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error) {
      // Clear any partial auth state
      ApiService.removeToken();
      localStorage.removeItem('user');
      setIsAuthenticated(false);
      setUser(null);
      
      const errorMessage = error.message || 'Login failed. Please try again.';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await ApiService.register(userData);
      
      if (response.success) {
        ApiService.setToken(response.token);
        setIsAuthenticated(true);
        setUser(response.user);
        return { success: true, message: response.message };
      } else {
        setError(response.message);
        return { success: false, message: response.message };
      }
    } catch (error) {
      const errorMessage = error.message || 'Registration failed. Please try again.';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    ApiService.removeToken();
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
    setError(null);
  };

  const value = {
    isAuthenticated,
    user,
    isLoading,
    error,
    login,
    register,
    logout,
    switchRole
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
