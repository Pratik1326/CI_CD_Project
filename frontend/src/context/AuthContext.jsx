import { createContext, useState, useEffect, useContext, useCallback } from 'react';
import api from '../config/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize auth on app load
  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (token && userData) {
          const parsedUser = JSON.parse(userData);
          
          // Verify token is still valid
          try {
            api.setAuthToken(token);
            // Optional: Make a quick API call to verify token
            // const verified = await api.auth.verifyToken();
            setUser(parsedUser);
          } catch (err) {
            // Token invalid, clear everything
            console.error('Token verification failed:', err);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setUser(null);
          }
        }
      } catch (error) {
        console.error('Failed to initialize auth:', error);
        localStorage. removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // Login function
  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.auth.login(email, password);
      const { token, user: userData } = response;
      
      if (! token || !userData) {
        throw new Error('Invalid response from server');
      }

      // Save to localStorage
      localStorage.setItem('token', token);
      localStorage. setItem('user', JSON.stringify(userData));
      
      // Set auth token for future requests
      api.setAuthToken(token);
      
      // Update state
      setUser(userData);
      
      return { success: true, user: userData };
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage = error.response?.data?.message || 
                          error.message || 
                          'Login failed. Please try again.';
      setError(errorMessage);
      
      return { 
        success:  false, 
        message: errorMessage 
      };
    } finally {
      setLoading(false);
    }
  }, []);

  // Register function
  const register = useCallback(async (name, email, password, role = 'student') => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.auth.register(name, email, password, role);
      const { token, user:  userData } = response;
      
      if (!token || !userData) {
        throw new Error('Invalid response from server');
      }

      // Save to localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      
      // Set auth token for future requests
      api.setAuthToken(token);
      
      // Update state
      setUser(userData);
      
      return { success: true, user: userData };
    } catch (error) {
      console.error('Registration error:', error);
      const errorMessage = error.response?.data?.message || 
                          error.message || 
                          'Registration failed. Please try again.';
      setError(errorMessage);
      
      return { 
        success: false, 
        message:  errorMessage 
      };
    } finally {
      setLoading(false);
    }
  }, []);

  // Logout function
  const logout = useCallback(() => {
    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Clear API auth token
    api.setAuthToken(null);
    
    // Clear state
    setUser(null);
    setError(null);
    
    // Redirect to login
    window.location.href = '/login';
  }, []);

  // Update user data (for profile updates)
  const updateUser = useCallback((updatedData) => {
    const updatedUser = { ...user, ... updatedData };
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  }, [user]);

  // Refresh user data from server
  const refreshUser = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await api.users.getMe();
      const userData = response.user || response;
      
      setUser(userData);
      localStorage. setItem('user', JSON.stringify(userData));
      
      return { success: true, user: userData };
    } catch (error) {
      console.error('Failed to refresh user:', error);
      return { success: false, message: 'Failed to refresh user data' };
    }
  }, []);

  // Check if user has specific role
  const hasRole = useCallback((role) => {
    if (Array.isArray(role)) {
      return role.includes(user?. role);
    }
    return user?.role === role;
  }, [user]);

  // Check if user is authenticated
  const isAuthenticated = useCallback(() => {
    return !!user && !!localStorage.getItem('token');
  }, [user]);

  // Check if user has any of the specified roles
  const hasAnyRole = useCallback((...roles) => {
    return roles.includes(user?.role);
  }, [user]);

  // Get user's display name
  const getDisplayName = useCallback(() => {
    return user?.name || user?.email?. split('@')[0] || 'User';
  }, [user]);

  // Context value
  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    updateUser,
    refreshUser,
    hasRole,
    hasAnyRole,
    isAuthenticated,
    getDisplayName,
    setError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  
  return context;
};

export default AuthContext;