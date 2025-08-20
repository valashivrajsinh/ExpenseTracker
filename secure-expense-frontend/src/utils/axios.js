import axios from 'axios';

// Configure the API instance
const instance = axios.create({
  baseURL: 'http://localhost:8081/api',
  // Adding withCredentials for auth requests
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  // Add a longer timeout for slow connections or backend
  timeout: 10000 
});

// Add a request interceptor
// This is perfect for routes that require a user to be logged in.
instance.interceptors.request.use(
  (config) => {
    // Don't add token for auth/signup endpoint
    if (config.url === '/auth/signup' || config.url === '/auth/login') {
      return config;
    }
    
    const token = localStorage.getItem('token');
    if (token) {
      // Add token to request header
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    
    // Handle actual errors (or pass through in production)
    if (error.message === 'Network Error') {
      console.error('Network Error: Unable to connect to the server. Please check if the backend server is running on http://localhost:8081');
      return Promise.reject(new Error('Unable to connect to the server. Please make sure the backend is running.'));
    }
    
    if (error.response?.status === 403) {
      console.error('403 Forbidden Error:', {
        message: "Authentication failed. Token may be invalid or expired.",
        url: error.config.url,
        method: error.config.method,
        headers: error.config.headers,
      });
      
      // If token validation fails, clear it
      if (error.config?.url.includes('/auth/validate')) {
        localStorage.removeItem('token');
      }
    }
    
    return Promise.reject(error);
  }
);

export default instance;
