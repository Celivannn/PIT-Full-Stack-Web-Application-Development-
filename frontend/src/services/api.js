import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

console.log('🔧 API Service Initialized');
console.log(`API URL: ${API_URL}`);

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    console.log('📤 Making request to:', config.url);
    
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);

// Log responses
api.interceptors.response.use(
  (response) => {
    console.log('📥 Response from:', response.config.url);
    return response;
  },
  (error) => {
    console.log('📥 Response error:', error.response?.status);
    return Promise.reject(error);
  }
);

export default api;