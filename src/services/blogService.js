import api from './api';

export const blogService = {
  // Get all blog posts
  getAllPosts: async () => {
    const response = await api.get('/posts');
    return response.data;
  },

  // Get single blog post
  getPostById: async (id) => {
    const response = await api.get(`/posts/${id}`);
    return response.data;
  },

  // Create new blog post
  createPost: async (post) => {
    const response = await api.post('/posts', post);
    return response.data;
  },

  // Update blog post
  updatePost: async (id, post) => {
    const response = await api.put(`/posts/${id}`, post);
    return response.data;
  },

  // Delete blog post
  deletePost: async (id) => {
    await api.delete(`/posts/${id}`);
  },
};
