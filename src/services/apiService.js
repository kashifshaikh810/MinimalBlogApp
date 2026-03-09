import axios from 'axios';

// Base API Configuration
const API_CONFIG = {
  BASE_URL: 'https://minimalblog-three.vercel.app/api',
  TIMEOUT: 10000,
};

// Simple in-memory storage for React Native (same as AuthContext)
const storage = {
  data: {},
  async getItem(key) {
    return this.data[key] || null;
  },
  async setItem(key, value) {
    this.data[key] = value;
  },
  async removeItem(key) {
    delete this.data[key];
  }
};

// Create axios instance with default configuration
const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token here if needed
    const token = storage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle common errors here
    let errorMessage = 'Something went wrong. Please try again.';
    
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      switch (status) {
        case 400:
          errorMessage = data?.message || 'Bad request. Please check your input.';
          break;
        case 401:
          errorMessage = data?.message || 'Authentication failed. Please login again.';
          // Handle unauthorized - clear token, redirect to login
          storage.removeItem('authToken');
          storage.removeItem('user');
          break;
        case 403:
          errorMessage = data?.message || 'Access denied. You don\'t have permission.';
          break;
        case 404:
          errorMessage = data?.message || 'Resource not found.';
          break;
        case 409:
          errorMessage = data?.message || 'Conflict. Resource already exists.';
          break;
        case 422:
          errorMessage = data?.message || 'Validation error. Please check your input.';
          break;
        case 429:
          errorMessage = 'Too many requests. Please try again later.';
          break;
        case 500:
          errorMessage = 'Server error. Please try again later.';
          break;
        case 503:
          errorMessage = 'Service unavailable. Please try again later.';
          break;
        default:
          errorMessage = data?.message || `Error ${status}. Please try again.`;
      }
      
      // Handle validation errors specifically
      if (data?.errors && typeof data.errors === 'object') {
        const validationErrors = Object.values(data.errors).flat();
        errorMessage = validationErrors.join(', ') || 'Validation error.';
      }
      
    } else if (error.request) {
      // Request was made but no response received
      errorMessage = 'Network error. Please check your internet connection.';
    } else if (error.code === 'ECONNABORTED') {
      // Request timeout
      errorMessage = 'Request timeout. Please try again.';
    } else if (error.code === 'NETWORK_ERROR') {
      // Network error
      errorMessage = 'Network error. Please check your internet connection.';
    }
    
    // Create enhanced error object
    const enhancedError = new Error(errorMessage);
    enhancedError.originalError = error;
    enhancedError.status = error.response?.status;
    enhancedError.data = error.response?.data;
    
    return Promise.reject(enhancedError);
  }
);

// Authentication APIs
export const authAPI = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await api.patch('/auth/me', profileData);
    return response.data;
  },

  register: async (name, email, password) => {
    const response = await api.post('/auth/register', { name, email, password });
    return response.data;
  },
};

// Blog Posts APIs
export const postsAPI = {
  getAll: async (page = 1, limit = 10) => {
    const response = await api.get('/posts', {
      params: { page, limit }
    });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/posts/${id}`);
    return response.data;
  },

  create: async (postData) => {
    const response = await api.post('/posts', postData);
    return response.data;
  },

  update: async (id, postData) => {
    const response = await api.patch(`/posts/${id}`, postData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/posts/${id}`);
    return response.data;
  },

  getMyPosts: async (page = 1, limit = 10) => {
    const response = await api.get('/posts/mine', {
      params: { page, limit }
    });
    return response.data;
  },

  // Comments API
  addComment: async (postId, comment) => {
    const response = await api.post(`/posts/${postId}/comments`, { text: comment });
    return response.data;
  },

  addRating: async (postId, rating) => {
    const response = await api.post(`/posts/${postId}/rating`, { rating });
    return response.data;
  },

  getComments: async (postId) => {
    const response = await api.get(`/posts/${postId}/comments`);
    return response.data;
  },

  // Likes API
  likePost: async (postId) => {
    const response = await api.post(`/posts/${postId}/like`);
    return response.data;
  },

  unlikePost: async (postId) => {
    const response = await api.delete(`/posts/${postId}/like`);
    return response.data;
  },

  // Rating API
  ratePost: async (postId, rating) => {
    const response = await api.post(`/posts/${postId}/rating`, { rating });
    return response.data;
  },
};

// Users API
export const usersAPI = {
  getAll: async (search = '') => {
    const response = await api.get('/users', {
      params: { search }
    });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  follow: async (userId) => {
    const response = await api.post(`/users/${userId}/follow`);
    return response.data;
  },

  unfollow: async (userId) => {
    const response = await api.delete(`/users/${userId}/follow`);
    return response.data;
  },

  getFollowers: async (userId) => {
    const response = await api.get(`/users/${userId}/followers`);
    return response.data;
  },

  getFollowing: async (userId) => {
    const response = await api.get(`/users/${userId}/following`);
    return response.data;
  },

  getUsers: async () => {
    const response = await api.get('/users');
    return response.data;
  },

  likePost: async (postId) => {
    const response = await api.post(`/posts/${postId}/like`);
    return response.data;
  },

  dislikePost: async (postId) => {
    const response = await api.post(`/posts/${postId}/dislike`);
    return response.data;
  },

  addComment: async (postId, commentData) => {
    const response = await api.post(`/posts/${postId}/comments`, commentData);
    return response.data;
  },
};

// Utility API
export const utilityAPI = {
  seed: async () => {
    const response = await api.get('/seed');
    return response.data;
  },

  uploadImage: async (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    
    const response = await api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

// Export default api instance for custom requests
export default api;
