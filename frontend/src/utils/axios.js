import axios from 'axios';
import { ERROR_MESSAGES, TIMEOUTS } from './constants';

const API_URL = import.meta. env.VITE_API_URL || 'http://localhost:5000';  // ← REMOVED /api

// ============================================
// CREATE AXIOS INSTANCE
// ============================================

const axiosInstance = axios.create({
  baseURL:  API_URL,
  timeout:  TIMEOUTS.API_REQUEST || 30000,
  headers:  {
    'Content-Type':  'application/json',
    'Accept': 'application/json'
  },
  withCredentials: false
});

// ============================================
// REQUEST INTERCEPTOR
// ============================================

axiosInstance.interceptors.request.use(
  (config) => {
    // Get token from localStorage
    const token = localStorage.getItem('token');
    
    // Add auth token to headers
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log request in development
    if (import.meta.env. DEV) {
      console.log(`🔵 ${config.method.toUpperCase()} ${config.url}`, {
        params: config.params,
        data: config.data
      });
    }
    
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise. reject(error);
  }
);

// ============================================
// RESPONSE INTERCEPTOR
// ============================================

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  
  failedQueue = [];
};

axiosInstance. interceptors.response.use(
  (response) => {
    // Log response in development
    if (import.meta.env.DEV) {
      console.log(`🟢 ${response.config.method.toUpperCase()} ${response.config.url}`, {
        status: response.status,
        data: response. data
      });
    }
    
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // ============================================
    // Handle 401 Unauthorized
    // ============================================
    if (error. response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Queue failed requests during token refresh
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(token => {
            originalRequest.headers. Authorization = `Bearer ${token}`;
            return axiosInstance(originalRequest);
          })
          .catch(err => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      // Check if we should attempt refresh or just logout
      const token = localStorage.getItem('token');
      
      if (! token) {
        // No token, redirect to login
        handleLogout();
        return Promise. reject(error);
      }

      // TODO: Implement token refresh if you have refresh tokens
      // For now, just logout
      handleLogout();
      processQueue(error, null);
      isRefreshing = false;
      
      return Promise.reject(error);
    }
    
    // ============================================
    // Handle 403 Forbidden
    // ============================================
    if (error. response?.status === 403) {
      console.error('❌ Access Forbidden:', error.response.data?. message || ERROR_MESSAGES. FORBIDDEN);
      
      // Show toast notification if available
      if (window.showToast) {
        window.showToast(
          error.response.data?.message || ERROR_MESSAGES.FORBIDDEN,
          'error'
        );
      }
    }
    
    // ============================================
    // Handle 404 Not Found
    // ============================================
    if (error.response?.status === 404) {
      console.error('❌ Not Found:', error.config.url);
      
      if (window.showToast) {
        window.showToast(
          error.response.data?.message || ERROR_MESSAGES.NOT_FOUND,
          'error'
        );
      }
    }
    
    // ============================================
    // Handle 422 Validation Error
    // ============================================
    if (error.response?.status === 422) {
      console.error('❌ Validation Error:', error.response.data);
      
      if (window.showToast) {
        window.showToast(
          error.response.data?.message || ERROR_MESSAGES.VALIDATION_ERROR,
          'error'
        );
      }
    }
    
    // ============================================
    // Handle 429 Too Many Requests
    // ============================================
    if (error.response?.status === 429) {
      console.error('❌ Rate Limited');
      
      if (window. showToast) {
        window.showToast(
          'Too many requests. Please slow down.',
          'warning'
        );
      }
    }
    
    // ============================================
    // Handle 500 Server Error
    // ============================================
    if (error.response?.status >= 500) {
      console.error('❌ Server Error:', error.response.status);
      
      if (window.showToast) {
        window.showToast(
          error.response. data?.message || ERROR_MESSAGES.SERVER_ERROR,
          'error'
        );
      }
    }
    
    // ============================================
    // Handle Network Errors
    // ============================================
    if (!error.response) {
      console.error('❌ Network Error - Backend may be down');
      console.error('API URL:', API_URL);
      
      if (error.code === 'ECONNABORTED') {
        // Timeout error
        if (window.showToast) {
          window.showToast(ERROR_MESSAGES. TIMEOUT, 'error');
        }
      } else {
        // General network error
        if (window.showToast) {
          window.showToast(ERROR_MESSAGES.NETWORK_ERROR, 'error');
        }
      }
    }
    
    // Log error in development
    if (import.meta. env.DEV) {
      console.error('❌ Response Error:', {
        url: error.config?. url,
        method: error. config?.method,
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
    }
    
    return Promise.reject(error);
  }
);

// ============================================
// HELPER FUNCTIONS
// ============================================

const handleLogout = () => {
  // Clear localStorage
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  
  // Clear axios auth header
  delete axiosInstance.defaults.headers.common['Authorization'];
  
  // Redirect to login (prevent infinite loop)
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
};

// ============================================
// UTILITY METHODS
// ============================================

// Set auth token manually
export const setAuthToken = (token) => {
  if (token) {
    axiosInstance. defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem('token', token);
  } else {
    delete axiosInstance.defaults. headers.common['Authorization'];
    localStorage.removeItem('token');
  }
};

// Clear auth token
export const clearAuthToken = () => {
  delete axiosInstance.defaults.headers.common['Authorization'];
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

// Get current auth token
export const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Check if user is authenticated
export const isAuthenticated = () => {
  return !!localStorage.getItem('token');
};

// Create request with custom config
export const createRequest = (config) => {
  return axiosInstance(config);
};

// Upload file with progress tracking
export const uploadFile = (url, formData, onProgress) => {
  return axiosInstance.post(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percentCompleted = Math. round(
          (progressEvent. loaded * 100) / progressEvent.total
        );
        onProgress(percentCompleted);
      }
    }
  });
};

// Download file
export const downloadFile = async (url, filename) => {
  try {
    const response = await axiosInstance.get(url, {
      responseType: 'blob'
    });
    
    const blob = new Blob([response.data]);
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document. createElement('a');
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(downloadUrl);
    
    return { success: true };
  } catch (error) {
    console.error('Download failed:', error);
    return { success: false, error };
  }
};

// Retry failed request
export const retryRequest = (error, maxRetries = 3, delay = 1000) => {
  const config = error.config;
  
  if (!config || !config.retry) {
    config.retry = 0;
  }
  
  config.retry += 1;
  
  if (config.retry > maxRetries) {
    return Promise.reject(error);
  }
  
  return new Promise((resolve) => {
    setTimeout(() => resolve(axiosInstance(config)), delay);
  });
};

// ============================================
// CANCEL TOKEN HELPER
// ============================================

export const CancelToken = axios. CancelToken;
export const isCancel = axios.isCancel;

// ============================================
// EXPORTS
// ============================================

export default axiosInstance;
export { API_URL };